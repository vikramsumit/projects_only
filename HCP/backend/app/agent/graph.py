from __future__ import annotations

from typing import Any, TypedDict

from sqlalchemy.ext.asyncio import AsyncSession

from app.agent.tools import edit_interaction, extract_patch_from_text, log_interaction, summarize_patch
from app.schemas import AgentMessageResponse, InteractionCreate, InteractionDraft, InteractionUpdate


class AgentState(TypedDict, total=False):
    session_id: str
    messages: list[dict[str, str]]
    draft: dict[str, Any]
    pending_tool_calls: list[str]


try:
    from langgraph.graph import END, StateGraph
    from langgraph.checkpoint.memory import MemorySaver

    def build_graph():
        graph = StateGraph(AgentState)

        def router(state: AgentState) -> AgentState:
            message = state.get("messages", [])[-1]["content"].lower()
            if "last visit" in message or "change sentiment" in message:
                state["pending_tool_calls"] = ["edit_interaction"]
            elif "save" in message or "submit" in message:
                state["pending_tool_calls"] = ["log_interaction"]
            else:
                state["pending_tool_calls"] = ["extract_patch"]
            return state

        graph.add_node("router", router)
        graph.set_entry_point("router")
        graph.add_edge("router", END)
        return graph.compile(checkpointer=MemorySaver())

except Exception:

    def build_graph():
        return None


async def run_agent_message(
    db: AsyncSession,
    *,
    session_id: str,
    message: str,
    draft: InteractionDraft,
    interaction_id: int | None = None,
) -> AgentMessageResponse:
    lower = message.lower()
    tool_calls: list[str] = []
    if "last visit" in lower or "change sentiment" in lower:
        patch = await extract_patch_from_text(db, message, draft)
        updates = InteractionUpdate(**{item.field: item.value for item in patch if item.field != "hcp_id"})
        updated, summary, full_patch = await edit_interaction(db, updates, interaction_id=interaction_id, natural_language_reference=message)
        tool_calls.append("edit_interaction")
        return AgentMessageResponse(reply=summary, updated_draft_patch=full_patch, tool_calls=tool_calls)

    patch = await extract_patch_from_text(db, message, draft)
    tool_calls.append("log_interaction")
    if "save" in lower or "submit" in lower:
        payload_data = draft.model_dump()
        for item in patch:
            payload_data[item.field] = item.value
        created, create_patch = await log_interaction(db, InteractionCreate(**payload_data, created_via="chat"))
        all_patch = patch + create_patch
        return AgentMessageResponse(
            reply=f"Saved the interaction for {created.hcp_name}. {summarize_patch(patch)}",
            updated_draft_patch=all_patch,
            tool_calls=tool_calls,
        )

    summary = summarize_patch(patch)
    reply = summary if summary else "I can help log that. Add an HCP, topics, sentiment, outcomes, or materials and I will update the draft."
    return AgentMessageResponse(reply=reply, updated_draft_patch=patch, tool_calls=tool_calls)
