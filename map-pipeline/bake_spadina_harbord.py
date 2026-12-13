"""Bake the Harbord four corners and two platform mouths with the shared junction profile."""
from bake_college_spadina import ROOT, main

if __name__ == "__main__":
    main(ROOT/"map-pipeline/reference/spadina-harbord/survey.json",
         ROOT/"game/src/fp/spadinaHarbord.data.json")
