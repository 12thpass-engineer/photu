"""Prepares Python for Immich's AI program, which is made for Linux. Import this before anything of Immich."""
import os
import shutil
import sys
from pathlib import Path
from types import ModuleType

shims = str(Path(__file__).parent / "shims")
sys.path.insert(0, shims)
os.environ["PYTHONPATH"] = shims  # for the programs Immich starts by itself

# Hands unused memory back to Linux. Windows has no such call to make.
allocator = ModuleType("immich_ml.allocator")
allocator.release = lambda: None  # type: ignore[attr-defined]
sys.modules["immich_ml.allocator"] = allocator

# Immich won't clear a broken download without this. Only this user can write to the folder.
shutil.rmtree.avoids_symlink_attacks = True  # type: ignore[attr-defined]
