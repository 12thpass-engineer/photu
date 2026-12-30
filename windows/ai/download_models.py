"""Downloads the AI models, so the first photo doesn't have to wait for them.
Usage: python download_models.py <search model> <text model> [<face model>]"""
import asyncio
import sys
from typing import Any

import windows_support  # noqa: F401
from immich_ml import main
from immich_ml.config import PreloadModelData


async def download(entry: Any) -> None:
    print(f"{entry.model.__name__} {entry.name}", flush=True)
    main.model_cache.get(entry).download()


search, text, *faces = sys.argv[1:]
face = faces[0] if faces else None
main._preload = download  # Immich lists what each model needs, and would also load it
asyncio.run(
    main.preload_models(
        PreloadModelData.model_validate(
            {
                "clip": {"textual": search, "visual": search},
                "ocr": {"detection": text, "recognition": text},
                "facial_recognition": {"detection": face, "recognition": face},
            }
        )
    )
)
