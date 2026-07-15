from __future__ import annotations

import json
import re
from datetime import date, datetime, time
from typing import Any

from fastapi import HTTPException
from rapidfuzz import fuzz
from sqlalchemy import desc, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import get_settings
from app.models import CreatedVia, HCP, Interaction, InteractionType, Material, Sample, Sentiment
from app.schemas import (
    CatalogItemRead,
    FollowupRequest,
    InteractionCreate,
    InteractionDraft,
    InteractionRead,
    InteractionUpdate,
    MaterialSelection,
    PatchOperation,
    SampleSelection,
)


TYPE_VALUES = {item.value: item for item in InteractionType}
SENTIMENT_VALUES = {item.value: item for item in Sentiment}


async def _call_groq(prompt: str, *, reasoning: bool = False, json_mode: bool = False) -> str | None:
    settings = get_settings()
    if not settings.groq_api_key:
        return None
    try:
        from groq import AsyncGroq
    except Exception:
        return None

    client = AsyncGroq(api_key=settings.groq_api_key)
    kwargs: dict[str, Any] = {
        "model": settings.groq_model_reasoning if reasoning else settings.groq_model_fast,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.2,
    }
    if json_mode:
        kwargs["response_format"] = {"type": "json_object"}
    response = await client.chat.completions.create(**kwargs)
    return response.choices[0].message.content


def _like(query: str) -> str:
    return f"%{query.strip()}%"


def _today_time_defaults(payload: InteractionCreate | InteractionDraft) -> tuple[date, time]:
    return payload.date or date.today(), payload.time or datetime.now().time().replace(second=0, microsecond=0)


def _material_to_selection(item: Material) -> MaterialSelection:
    return MaterialSelection(id=item.id, title=item.title, type=item.type, product=item.product)


def _sample_to_selection(item: Sample) -> SampleSelection:
    return SampleSelection(id=item.id, name=item.name, product=item.product, quantity="1")


async def interaction_to_read(interaction: Interaction) -> InteractionRead:
    return InteractionRead(
        id=interaction.id,
        hcp_id=interaction.hcp_id,
        hcp_name=interaction.hcp.name if interaction.hcp else interaction.hcp_name_snapshot or "",
        interaction_type=interaction.interaction_type.value,
        date=interaction.date,
        time=interaction.time,
        attendees=interaction.attendees or [],
        topics_discussed=interaction.topics_discussed or "",
        materials_shared=[_material_to_selection(item) for item in interaction.materials],
        samples_distributed=[_sample_to_selection(item) for item in interaction.samples],
        sentiment=interaction.sentiment.value,
        outcomes=interaction.outcomes or "",
        follow_up_actions=interaction.follow_up_actions or "",
        ai_suggested_followups=interaction.ai_suggested_followups or [],
        created_via=interaction.created_via.value,
        created_at=interaction.created_at,
        updated_at=interaction.updated_at,
    )


async def resolve_hcp(db: AsyncSession, hcp_name: str, hcp_id: int | None = None) -> HCP | None:
    if hcp_id:
        return await db.get(HCP, hcp_id)
    if not hcp_name.strip():
        return None
    result = await db.execute(select(HCP))
    hcps = list(result.scalars())
    ranked = sorted(hcps, key=lambda hcp: fuzz.partial_ratio(hcp_name.lower(), hcp.name.lower()), reverse=True)
    if ranked and fuzz.partial_ratio(hcp_name.lower(), ranked[0].name.lower()) >= 72:
        return ranked[0]
    hcp = HCP(name=hcp_name.strip(), specialty="Unknown", affiliation="New contact")
    db.add(hcp)
    await db.flush()
    return hcp


async def _sync_catalog_links(
    db: AsyncSession,
    interaction: Interaction,
    materials: list[MaterialSelection],
    samples: list[SampleSelection],
) -> None:
    interaction.materials.clear()
    for selected in materials:
        item = await db.get(Material, selected.id) if selected.id else None
        if item is None and selected.title:
            item = Material(title=selected.title, type=selected.type or "material", product=selected.product)
            db.add(item)
            await db.flush()
        if item:
            interaction.materials.append(item)

    interaction.samples.clear()
    for selected in samples:
        item = await db.get(Sample, selected.id) if selected.id else None
        if item is None and selected.name:
            item = Sample(name=selected.name, product=selected.product)
            db.add(item)
            await db.flush()
        if item:
            interaction.samples.append(item)


async def search_hcp(db: AsyncSession, query: str) -> list[dict[str, Any]]:
    """Search HCPs by partial name, specialty, or affiliation and return ranked CRM matches."""
    stmt = select(HCP).order_by(HCP.name).limit(25)
    if query:
        stmt = select(HCP).where(
            or_(HCP.name.ilike(_like(query)), HCP.specialty.ilike(_like(query)), HCP.affiliation.ilike(_like(query)))
        )
    result = await db.execute(stmt)
    rows = list(result.scalars())
    if query:
        rows = sorted(rows, key=lambda hcp: fuzz.partial_ratio(query.lower(), hcp.name.lower()), reverse=True)
    return [
        {
            "id": hcp.id,
            "name": hcp.name,
            "specialty": hcp.specialty,
            "affiliation": hcp.affiliation,
            "email": hcp.email,
            "phone": hcp.phone,
            "last_interaction_at": hcp.last_interaction_at,
        }
        for hcp in rows[:10]
    ]


async def search_materials_samples(db: AsyncSession, query: str = "", kind: str | None = None) -> list[dict[str, Any]]:
    """Search the materials and samples catalogs for modal selection and chat resolution."""
    results: list[dict[str, Any]] = []
    if kind in (None, "", "material"):
        stmt = select(Material)
        if query:
            stmt = stmt.where(or_(Material.title.ilike(_like(query)), Material.product.ilike(_like(query))))
        materials = list((await db.execute(stmt.limit(12))).scalars())
        results.extend(
            {
                "id": item.id,
                "title": item.title,
                "type": item.type,
                "product": item.product,
                "description": item.description,
                "kind": "material",
            }
            for item in materials
        )
    if kind in (None, "", "sample"):
        stmt = select(Sample)
        if query:
            stmt = stmt.where(or_(Sample.name.ilike(_like(query)), Sample.product.ilike(_like(query))))
        samples = list((await db.execute(stmt.limit(12))).scalars())
        results.extend(
            {
                "id": item.id,
                "title": item.name,
                "name": item.name,
                "type": "sample",
                "product": item.product,
                "description": item.description,
                "kind": "sample",
            }
            for item in samples
        )
    return results


async def log_interaction(db: AsyncSession, payload: InteractionCreate) -> tuple[InteractionRead, list[PatchOperation]]:
    """Persist a new HCP interaction from structured form data or chat-extracted draft values."""
    hcp = await resolve_hcp(db, payload.hcp_name, payload.hcp_id)
    selected_date, selected_time = _today_time_defaults(payload)
    interaction = Interaction(
        hcp_id=hcp.id if hcp else None,
        hcp_name_snapshot=hcp.name if hcp else payload.hcp_name,
        interaction_type=TYPE_VALUES.get(payload.interaction_type, InteractionType.meeting),
        date=selected_date,
        time=selected_time,
        attendees=payload.attendees,
        topics_discussed=payload.topics_discussed,
        sentiment=SENTIMENT_VALUES.get(payload.sentiment, Sentiment.neutral),
        outcomes=payload.outcomes,
        follow_up_actions=payload.follow_up_actions,
        ai_suggested_followups=payload.ai_suggested_followups,
        created_via=CreatedVia(payload.created_via),
    )
    db.add(interaction)
    await db.flush()
    await _sync_catalog_links(db, interaction, payload.materials_shared, payload.samples_distributed)
    if hcp:
        hcp.last_interaction_at = datetime.combine(selected_date, selected_time)
    interaction_id = interaction.id
    await db.commit()
    interaction = await _load_interaction(db, interaction_id)
    read = await interaction_to_read(interaction)
    return read, [PatchOperation(field="id", value=read.id), PatchOperation(field="hcp_id", value=read.hcp_id)]


async def _load_interaction(db: AsyncSession, interaction_id: int) -> Interaction:
    stmt = (
        select(Interaction)
        .options(selectinload(Interaction.hcp), selectinload(Interaction.materials), selectinload(Interaction.samples))
        .where(Interaction.id == interaction_id)
    )
    interaction = (await db.execute(stmt)).scalar_one_or_none()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


async def _resolve_interaction_reference(db: AsyncSession, reference: str) -> Interaction | None:
    words = re.findall(r"dr\.?\s+[a-z]+|[a-z]+", reference.lower())
    stmt = select(Interaction).options(selectinload(Interaction.hcp), selectinload(Interaction.materials), selectinload(Interaction.samples))
    stmt = stmt.order_by(desc(Interaction.date), desc(Interaction.updated_at)).limit(30)
    rows = list((await db.execute(stmt)).scalars())
    if not rows:
        return None
    ranked = sorted(
        rows,
        key=lambda item: fuzz.partial_ratio(" ".join(words), (item.hcp.name if item.hcp else item.hcp_name_snapshot or "").lower()),
        reverse=True,
    )
    return ranked[0]


async def edit_interaction(
    db: AsyncSession,
    updates: InteractionUpdate,
    interaction_id: int | None = None,
    natural_language_reference: str | None = None,
) -> tuple[InteractionRead, str, list[PatchOperation]]:
    """Modify an existing interaction by id or a natural-language reference to a past visit."""
    interaction = await _load_interaction(db, interaction_id) if interaction_id else await _resolve_interaction_reference(db, natural_language_reference or "")
    if not interaction:
        raise HTTPException(status_code=404, detail="No matching interaction found")

    before = await interaction_to_read(interaction)
    update_data = updates.model_dump(exclude_unset=True)
    if "hcp_name" in update_data or "hcp_id" in update_data:
        hcp = await resolve_hcp(db, update_data.get("hcp_name") or before.hcp_name, update_data.get("hcp_id"))
        interaction.hcp_id = hcp.id if hcp else None
        interaction.hcp_name_snapshot = hcp.name if hcp else update_data.get("hcp_name")
    scalar_map = {
        "interaction_type": lambda value: TYPE_VALUES.get(value, InteractionType.meeting),
        "date": lambda value: value,
        "time": lambda value: value,
        "attendees": lambda value: value,
        "topics_discussed": lambda value: value,
        "sentiment": lambda value: SENTIMENT_VALUES.get(value, Sentiment.neutral),
        "outcomes": lambda value: value,
        "follow_up_actions": lambda value: value,
        "ai_suggested_followups": lambda value: value,
    }
    for key, convert in scalar_map.items():
        if key in update_data:
            setattr(interaction, key, convert(update_data[key]))
    if "materials_shared" in update_data or "samples_distributed" in update_data:
        await _sync_catalog_links(
            db,
            interaction,
            updates.materials_shared or before.materials_shared,
            updates.samples_distributed or before.samples_distributed,
        )
    interaction_id = interaction.id
    await db.commit()
    interaction = await _load_interaction(db, interaction_id)
    after = await interaction_to_read(interaction)
    patch = diff_drafts(before.model_dump(mode="json"), after.model_dump(mode="json"))
    summary = summarize_patch(patch) or "Interaction updated."
    return after, summary, patch


async def summarize_voice_note(transcript: str, consent: bool) -> str:
    """Summarize a pasted voice-note transcript only when explicit consent is true."""
    if consent is not True:
        raise HTTPException(status_code=400, detail="Consent required before summarizing a voice note.")
    prompt = (
        "Summarize this pharma field interaction transcript into concise bullet points for CRM Topics Discussed. "
        "Keep it factual and compliance-friendly.\n\nTranscript:\n"
        f"{transcript}"
    )
    llm = await _call_groq(prompt, reasoning=True)
    if llm:
        return llm.strip()
    clauses = [part.strip() for part in re.split(r"[.;\n]+", transcript) if part.strip()]
    bullets = clauses[:4] or ["Transcript reviewed; no clear discussion points detected."]
    return "\n".join(f"- {item}" for item in bullets)


async def suggest_followup(db: AsyncSession, request: FollowupRequest) -> list[str]:
    """Generate concrete follow-up suggestions from topics, sentiment, outcomes, and recent HCP history."""
    draft = request.draft
    history = ""
    if draft.hcp_id:
        stmt = (
            select(Interaction)
            .where(Interaction.hcp_id == draft.hcp_id)
            .order_by(desc(Interaction.date))
            .limit(3)
        )
        rows = list((await db.execute(stmt)).scalars())
        history = "\n".join(f"{row.date}: {row.topics_discussed} / {row.outcomes}" for row in rows)
    prompt = (
        "Generate 2-4 specific HCP CRM follow-up actions as JSON array of strings. "
        "Avoid generic advice.\n"
        f"Topics: {draft.topics_discussed}\nSentiment: {draft.sentiment}\nOutcomes: {draft.outcomes}\nHistory:\n{history}"
    )
    llm = await _call_groq(prompt, reasoning=True, json_mode=True)
    if llm:
        try:
            parsed = json.loads(llm)
            suggestions = parsed if isinstance(parsed, list) else parsed.get("suggestions", [])
            if suggestions:
                return [str(item) for item in suggestions[:4]]
        except Exception:
            pass
    suggestions = []
    if "phase iii" in draft.topics_discussed.lower() or "oncoboost" in draft.topics_discussed.lower():
        suggestions.append("Send OncoBoost Phase III PDF with approved efficacy highlights")
    if draft.sentiment == "positive":
        suggestions.append("Schedule a follow-up meeting in 2 weeks to discuss adoption next steps")
    elif draft.sentiment == "negative":
        suggestions.append("Share safety and access clarification materials before the next visit")
    else:
        suggestions.append("Send a concise recap email with the agreed discussion points")
    if draft.outcomes:
        suggestions.append("Create a task to confirm the agreed outcome with the office staff")
    suggestions.append("Log sample accountability details before end of day")
    return suggestions[:4]


def diff_drafts(before: dict[str, Any], after: dict[str, Any]) -> list[PatchOperation]:
    ignored = {"id", "created_at", "updated_at", "created_via"}
    patch = []
    for key, value in after.items():
        if key not in ignored and before.get(key) != value:
            patch.append(PatchOperation(field=key, value=value))
    return patch


def summarize_patch(patch: list[PatchOperation]) -> str:
    if not patch:
        return ""
    labels = {
        "hcp_name": "HCP",
        "interaction_type": "type",
        "topics_discussed": "topics",
        "materials_shared": "materials",
        "samples_distributed": "samples",
        "follow_up_actions": "follow-ups",
    }
    parts = []
    for item in patch[:4]:
        value = item.value
        if isinstance(value, list):
            parts.append(f"{labels.get(item.field, item.field)} ({len(value)})")
        else:
            parts.append(f"{labels.get(item.field, item.field)}")
    return "Updated: " + ", ".join(parts)


async def extract_patch_from_text(db: AsyncSession, message: str, draft: InteractionDraft) -> list[PatchOperation]:
    """Extract structured draft updates from a rep's free-text chat turn."""
    schema_hint = {
        "hcp_name": "string",
        "interaction_type": "Meeting|Call|Email|Conference|Other",
        "topics_discussed": "string",
        "sentiment": "positive|neutral|negative",
        "outcomes": "string",
        "follow_up_actions": "string",
    }
    prompt = (
        "Extract only changed CRM draft fields from this message as JSON object. "
        f"Allowed schema: {json.dumps(schema_hint)}\nMessage: {message}"
    )
    llm = await _call_groq(prompt, json_mode=True)
    patch_data: dict[str, Any] = {}
    if llm:
        try:
            patch_data = {k: v for k, v in json.loads(llm).items() if v not in (None, "", [])}
        except Exception:
            patch_data = {}

    text = message.strip()
    lower = text.lower()
    if not patch_data:
        doctor = re.search(r"(dr\.?\s+[a-z][a-z\s.-]+?)(?:,| discussed| shared| with|$)", text, re.I)
        if doctor:
            patch_data["hcp_name"] = doctor.group(1).strip().replace("Dr ", "Dr. ")
        if "positive" in lower:
            patch_data["sentiment"] = "positive"
        elif "negative" in lower:
            patch_data["sentiment"] = "negative"
        elif "neutral" in lower:
            patch_data["sentiment"] = "neutral"
        for label in ["Meeting", "Call", "Email", "Conference"]:
            if label.lower() in lower:
                patch_data["interaction_type"] = label
                break
        topic_match = re.search(r"discussed\s+(.+?)(?:,?\s+(positive|neutral|negative|shared|outcome|follow)|$)", text, re.I)
        if topic_match:
            existing = (draft.topics_discussed + "\n").strip() if draft.topics_discussed else ""
            patch_data["topics_discussed"] = f"{existing}{topic_match.group(1).strip()}"
        if "follow" in lower or "next step" in lower:
            patch_data["follow_up_actions"] = text

    if "brochure" in lower or "pdf" in lower or "material" in lower:
        material_query = "OncoBoost" if "oncoboost" in lower else "brochure" if "brochure" in lower else "pdf" if "pdf" in lower else message
        materials = await search_materials_samples(db, material_query, "material")
        if materials:
            first = materials[0]
            current = [item.model_dump() for item in draft.materials_shared]
            if not any(item.get("id") == first["id"] for item in current):
                current.append({"id": first["id"], "title": first["title"], "type": first["type"], "product": first.get("product")})
                patch_data["materials_shared"] = current
    if "sample" in lower:
        sample_query = "OncoBoost" if "oncoboost" in lower else "sample"
        samples = await search_materials_samples(db, sample_query, "sample")
        if samples:
            first = samples[0]
            current = [item.model_dump() for item in draft.samples_distributed]
            if not any(item.get("id") == first["id"] for item in current):
                current.append({"id": first["id"], "name": first["title"], "product": first.get("product"), "quantity": "1"})
                patch_data["samples_distributed"] = current

    if patch_data.get("hcp_name"):
        hcp = await resolve_hcp(db, str(patch_data["hcp_name"]))
        if hcp:
            patch_data["hcp_id"] = hcp.id
            patch_data["hcp_name"] = hcp.name

    return [PatchOperation(field=key, value=value) for key, value in patch_data.items()]
