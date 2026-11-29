"""Copy a file (e.g. a screenshot with a >260-char path) into the reference folder.

  python tools/store.py <src> <dst>
"""
import os, shutil, sys


def long(p):
    p = os.path.abspath(p)
    return "\\\\?\\" + p if os.name == "nt" and not p.startswith("\\\\?\\") else p


src, dst = sys.argv[1], sys.argv[2]
os.makedirs(long(os.path.dirname(os.path.abspath(dst))), exist_ok=True)
shutil.copyfile(long(src), long(dst))
print("stored", dst)
