import os
import json
import requests

# Configuration
url = "http://localhost:5984/ecolibtube/_index"
auth = ("ADMIN", "ADMIN")
file_path = "app/by_creator.json"

try:
    # 1. Lecture du fichier JSON
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), file_path), "r", encoding='utf-8') as f:
        payload = json.load(f)

    # 2. Envoi de la requête POST à CouchDB
    response = requests.post(
        url,
        json=payload,  # Définit automatiquement l'en-tête Content-Type: application/json
        auth=auth
    )

    # 3. Vérification du statut HTTP (lève une exception en cas d'erreur 4xx ou 5xx)
    response.raise_for_status()

    print("Importation réussie !")
    print("Réponse de CouchDB :", response.json())

except FileNotFoundError:
    print(f"Erreur : Le fichier '{file_path}' est introuvable.")
except json.JSONDecodeError:
    print(f"Erreur : Le fichier '{file_path}' n'est pas un JSON valide.")
except requests.exceptions.RequestException as e:
    print(f"Erreur lors de la requête HTTP : {e}")
    if e.response is not None:
        print("Détails CouchDB :", e.response.text)
