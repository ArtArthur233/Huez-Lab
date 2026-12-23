"""Récupère le bulletin avalanche officiel (BERA) de Météo-France pour les Grandes Rousses
et en tire un petit fichier bra.json que l'app lit. Aucun niveau n'est calculé ici."""
import base64, json, os, sys, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

MASSIF = "12"  # Grandes-Rousses
URL = "https://public-api.meteofrance.fr/public/DPBRA/v1/massif/BRA?id-massif=" + MASSIF + "&format=xml"
TOKEN_URL = "https://portail-api.meteofrance.fr/token"


def get(url, headers, data=None):
    req = urllib.request.Request(url, data=data, headers={"User-Agent": "bra-fetch", **headers})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        # la réponse de Météo-France dit pourquoi l'accès est refusé ; elle ne contient pas la clé
        print("Météo-France répond %s : %s" % (e.code, e.read(400).decode("utf-8", "replace")), file=sys.stderr)
        raise


def describe(key):
    """Type et durée de la clé, pour comprendre un refus. N'affiche jamais la clé."""
    try:
        part = key.split(".")[1]
        c = json.loads(base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)))
        apis = [a.get("name") for a in c.get("subscribedAPIs", [])]
        print("Clé : type %s, valable %s s, expire %s, API %s" % (
            c.get("token_type") or c.get("typ") or "?", c.get("exp", 0) - c.get("iat", 0), c.get("exp"), apis), file=sys.stderr)
    except Exception:
        print("Clé : format illisible, sans doute incomplète (%d parties)" % len(key.split(".")), file=sys.stderr)


def download(key):
    # une « API Key » du portail est un long jeton qui commence par eyJ ; sinon c'est l'identifiant d'application
    if key.startswith("eyJ"):
        describe(key)
        return get(URL, {"apikey": key})
    if ":" in key:
        key = base64.b64encode(key.encode()).decode()
    body = urllib.parse.urlencode({"grant_type": "client_credentials"}).encode()
    token = json.loads(get(TOKEN_URL, {"Authorization": "Basic " + key}, body))["access_token"]
    return get(URL, {"Authorization": "Bearer " + token})


def when(text):
    """Les dates du bulletin sont en heure de Paris, sans fuseau."""
    d = datetime.fromisoformat(text)
    return d if d.tzinfo else d.replace(tzinfo=ZoneInfo("Europe/Paris"))


def level(text):
    text = (text or "").strip()
    return int(text) if text in ("1", "2", "3", "4", "5") else None


def parse(xml):
    root = ET.fromstring(xml)
    if root.get("ID") != MASSIF:
        raise ValueError("massif inattendu : %s" % root.get("ID"))
    risk = root.find(".//CARTOUCHERISQUE/RISQUE")
    if risk is None:
        raise ValueError("pas de bloc RISQUE")
    issued = when(root.get("DATEBULLETIN"))
    until = when(root.get("DATEVALIDITE") or root.get("DATEECHEANCE"))
    if not issued < until <= issued + timedelta(hours=48):
        raise ValueError("dates incohérentes : %s, %s" % (issued, until))
    low, high, top = level(risk.get("RISQUE1")), level(risk.get("RISQUE2")), level(risk.get("RISQUEMAXI"))
    if low is None and top is None:
        raise ValueError("aucun niveau de risque")
    alt = "".join(c for c in (risk.get("ALTITUDE") or "") if c.isdigit())
    return {
        "massif": root.get("MASSIF"),
        "issued": int(issued.timestamp() * 1000),
        "until": int(until.timestamp() * 1000),
        "r1": low, "e1": level(risk.get("EVOLURISQUE1")), "loc1": risk.get("LOC1") or "",
        "r2": high, "e2": level(risk.get("EVOLURISQUE2")), "loc2": risk.get("LOC2") or "",
        "alt": int(alt) if alt else None,
        "max": top,
        "text": " ".join((risk.get("COMMENTAIRE") or "").split()),
    }


if __name__ == "__main__":
    key = os.environ.get("METEOFRANCE_KEY", "").strip()
    if not key:
        sys.exit("Le secret METEOFRANCE_KEY n'est pas défini.")
    with open(sys.argv[1], "w", encoding="utf-8") as f:
        json.dump(parse(download(key)), f, ensure_ascii=False)
