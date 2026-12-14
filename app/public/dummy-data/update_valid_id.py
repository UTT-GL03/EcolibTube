import os
import json
import random as rd

FILE_TO_OPEN="data_sample.json"
FILE_TO_WRITE="data_sample.json"

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), FILE_TO_OPEN), "r", encoding="utf-8") as file:
    data = json.load(file)
    
    accounts = [account for account in data["docs"] if account["_id"].startswith("account:")]
    videos = [video for video in data["docs"] if video["_id"].startswith("video:")]
    comments = [comment for comment in data["docs"] if comment["_id"].startswith("comment:")]
    likes = [like for like in  data["docs"] if like["_id"].startswith("like:")]

    for a in accounts:
        for i in range(len(a["followed_creators"])):
            a["followed_creators"][i] = rd.choice(accounts)["_id"]
    for v in videos:
        v["creator"] = rd.choice(accounts)["_id"]
    for c in comments:
        c["video"] = rd.choice(videos)["_id"]
        c["creator"] = rd.choice(accounts)["_id"]
    for l in likes:
        l["video"] = rd.choice(videos)["_id"]
        l["creator"] = rd.choice(accounts)["_id"]

with open(FILE_TO_WRITE, "w", encoding="utf-8") as file:
    json.dump({"docs": (accounts + comments + videos + likes)}, file, indent=2, sort_keys=True)

print("DONE !")
