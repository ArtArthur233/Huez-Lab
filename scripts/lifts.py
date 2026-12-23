"""Lit le relevé d'ouverture de l'Alpe d'Huez déclaré par la station (ANMSM), via le flux public de skiradar.fr,
et en tire un petit fichier lifts.json que l'app lit. Aucun chiffre n'est estimé ici."""
import json, sys, urllib.request

URL = "https://api.skiradar.fr/api/v1/geo-feed?niche=montagne&limit=500&page=%d"


def station():
    page, last = 1, 1
    while page <= last:
        req = urllib.request.Request(URL % page, headers={"Accept": "application/json", "User-Agent": "ski-app/1.0"})
        feed = json.load(urllib.request.urlopen(req, timeout=60))
        for s in feed["stations"]:
            if s["id"] == "alpe-d-huez":
                return s
        last, page = min(int(feed.get("totalPages", 1)), 10), page + 1
    raise SystemExit("Alpe d'Huez absente du flux")


def main(out):
    n = station()["neige"]
    d = {"open": n["remonteesOuvertes"], "total": n["remonteesTotal"], "pOpen": n.get("pistesOuvertes"), "pTotal": n.get("pistesTotal"), "at": n["releveLe"]}
    if not (0 <= d["open"] <= d["total"] and d["total"] > 0):
        raise SystemExit("Relevé incohérent : %s" % d)
    print(d)
    with open(out, "w") as f:
        json.dump(d, f)


main(sys.argv[1])
