import os
from pathlib import Path
def launch(pw):
 # Prefer installed Playwright shell, including the Windows per-user cache.
 shell=Path.home()/'AppData/Local/ms-playwright'
 path=shell/'chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe'
 exe=path if path.exists() else None
 return pw.chromium.launch(executable_path=str(exe) if exe else None,args=['--enable-unsafe-swiftshader'])
