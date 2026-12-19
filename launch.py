"""Double-click launchers call this file. Manual setup is described in README."""
from pathlib import Path
import subprocess
import os
import sys
import venv

os.chdir(Path(__file__).resolve().parent)
if not (3, 12) <= sys.version_info[:2] <= (3, 14):
    raise SystemExit("Install Python 3.12, 3.13 or 3.14 and try again.")

python = Path(".venv/Scripts/python.exe" if os.name == "nt" else ".venv/bin/python")
if not python.exists():
    print("Creating the project environment…", flush=True)
    venv.create(".venv", with_pip=True)

print("1   Open dashboard   [Enter]")
print("2   Intro notebook (start here)")
print("3   Run tests")
print("4   Rebuild reports and save models")
print("5   Advanced notebook (five classifiers)")
mode = input("Choose 1-5: ").strip() or "1"
commands = {"1": ["app.py"], "2": ["-m", "notebook", "Intro.ipynb"],
            "5": ["-m", "notebook", "Start_Here.ipynb"],
            "3": ["-m", "unittest", "discover", "-s", "tests"], "4": ["train.py"]}
if mode not in commands:
    raise SystemExit("Please enter 1, 2, 3, 4 or 5.")

requirements = "classroom.txt" if mode in ("2", "5") else "requirements.txt"
marker = python.parent / (requirements + ".installed")
spec = Path("requirements.txt").read_bytes() + Path(requirements).read_bytes()
if not marker.exists() or marker.read_bytes() != spec:
    print("Installing dependencies. Internet is needed for this step.", flush=True)
    subprocess.run([python, "-m", "pip", "install", "-r", requirements], check=True)
    marker.write_bytes(spec)
print("Starting VoltWorks…", flush=True)
try:
    sys.exit(subprocess.call([python, *commands[mode]]))
except KeyboardInterrupt:
    print("Stopped.")
