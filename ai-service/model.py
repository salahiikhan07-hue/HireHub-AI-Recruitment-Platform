
from sentence_transformers import SentenceTransformer
import numpy as np

# Load pretrained AI model
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

model = SentenceTransformer(MODEL_NAME)

# Semantic similarity threshold
THRESHOLD = 0.75


def parse_skills(text):
    return list(dict.fromkeys(
        skill.strip().lower()
        for skill in text.split(",")
        if skill.strip()
    ))


def calculate_match(candidate_skills, required_skills):

    candidate = parse_skills(candidate_skills)
    required = parse_skills(required_skills)

    if not required:
        return {
            "score": 0,
            "matched": [],
            "missing": []
        }

    if not candidate:
        return {
            "score": 0,
            "matched": [],
            "missing": required
        }

    candidate_embeddings = model.encode(
        candidate,
        normalize_embeddings=True
    )

    required_embeddings = model.encode(
        required,
        normalize_embeddings=True
    )

    similarity_matrix = np.matmul(
        required_embeddings,
        candidate_embeddings.T
    )

    matched = []
    missing = []
    details = []

    for i, skill in enumerate(required):

        best_index = int(np.argmax(similarity_matrix[i]))
        similarity = float(similarity_matrix[i][best_index])

        if skill in candidate:
            best_skill = skill
            similarity = 1.0
        else:
            best_skill = candidate[best_index]

        if similarity >= THRESHOLD:
            matched.append(skill)
        else:
            missing.append(skill)

        details.append({
            "required_skill": skill,
            "candidate_skill": best_skill,
            "similarity": round(similarity * 100, 2)
        })

    score = round(
        len(matched) / len(required) * 100, 2
    )

    return {
        "score": score,
        "matched": matched,
        "missing": missing,
        "details": details,
        "algorithm": "Sentence Transformer"
    }


if __name__ == "__main__":

    result = calculate_match(
        "Java, JS, React, SQL",
        "Java, JavaScript, React, PostgreSQL, Git"
    )

    print(result)
