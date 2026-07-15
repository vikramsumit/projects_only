import asyncio
from datetime import datetime

from sqlalchemy import select

from app.db.session import init_models, session_context
from app.models import HCP, Material, Sample


async def main() -> None:
    await init_models()

    async with session_context() as db:
        exists = (await db.execute(select(HCP).limit(1))).scalar_one_or_none()
        if exists:
            print("Seed data already present.")
            return

        db.add_all(
            [
                HCP(
                    name="Dr. Smith",
                    specialty="Oncology",
                    affiliation="CityCare Medical Center",
                    email="smith@example.test",
                    phone="+1 555 0101",
                    last_interaction_at=datetime(2026, 7, 1, 10, 30),
                ),
                HCP(
                    name="Dr. Sharma",
                    specialty="Medical Oncology",
                    affiliation="North Valley Hospital",
                    email="sharma@example.test",
                    phone="+1 555 0102",
                ),
                HCP(
                    name="Dr. Elena Rodriguez",
                    specialty="Pulmonology",
                    affiliation="Riverside Clinic",
                    email="erodriguez@example.test",
                    phone="+1 555 0103",
                ),
                HCP(
                    name="Dr. Michael Lee",
                    specialty="Internal Medicine",
                    affiliation="Lakeside Health",
                    email="mlee@example.test",
                    phone="+1 555 0104",
                ),
            ]
        )
        db.add_all(
            [
                Material(
                    title="OncoBoost Phase III PDF",
                    type="PDF",
                    product="OncoBoost",
                    description="Approved clinical efficacy summary for Phase III data.",
                ),
                Material(
                    title="OncoBoost Patient Brochure",
                    type="Brochure",
                    product="OncoBoost",
                    description="Patient-friendly education material.",
                ),
                Material(
                    title="CardioEase Dosing Guide",
                    type="Guide",
                    product="CardioEase",
                    description="Approved dosing and titration reference.",
                ),
                Material(
                    title="Adherence Conversation Aid",
                    type="Detail Aid",
                    product="Portfolio",
                    description="HCP discussion aid for adherence barriers.",
                ),
            ]
        )
        db.add_all(
            [
                Sample(name="OncoBoost Starter Sample", product="OncoBoost", description="Starter sample pack."),
                Sample(name="CardioEase 10mg Sample", product="CardioEase", description="10mg blister sample."),
                Sample(name="DermaCalm Trial Tube", product="DermaCalm", description="Trial-size topical sample."),
            ]
        )
        await db.commit()
        print("Seed data inserted.")


if __name__ == "__main__":
    asyncio.run(main())
