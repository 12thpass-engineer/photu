"""Runs Immich's AI program for the server on this PC. Usage: python serve.py <port>"""
import sys

import windows_support  # noqa: F401
import uvicorn
from immich_ml.main import app

uvicorn.run(app, host="127.0.0.1", port=int(sys.argv[1]), log_config=None, access_log=False)
