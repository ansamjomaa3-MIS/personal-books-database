from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from openai import OpenAI
import os
import json
import base64


router = APIRouter(
    prefix="/ai",
    tags=["AI"]
)


# ─────────────────────────────────────────────
# Text AI
# ─────────────────────────────────────────────

class AnalyzeBookRequest(BaseModel):
    text: str


@router.post("/analyze-book")
def analyze_book(data: AnalyzeBookRequest):

    try:
        api_key = os.getenv("OPENAI_API_KEY")

        if not api_key:
            raise HTTPException(
                status_code=500,
                detail="OPENAI_API_KEY is not configured"
            )

        client = OpenAI(api_key=api_key)

        response = client.responses.create(
            model="gpt-5-mini",
            input=[
                {
                    "role": "system",
                    "content": (
                        "You are a book information extraction assistant. "
                        "Extract the book title, author, and category from the "
                        "provided text. Return ONLY valid JSON with exactly "
                        "these fields: title, author, category."
                    )
                },
                {
                    "role": "user",
                    "content": data.text
                }
            ]
        )

        result_text = response.output_text.strip()

        result = json.loads(result_text)

        return {
            "title": result.get("title", ""),
            "author": result.get("author", ""),
            "category": result.get("category", "")
        }

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="AI returned invalid JSON"
        )

    except HTTPException:
        raise

    except Exception as e:
        print("AI ERROR:", str(e))
        raise HTTPException(
            status_code=500,
            detail="Failed to analyze book"
        )


# ─────────────────────────────────────────────
# Image AI
# ─────────────────────────────────────────────

@router.post("/analyze-book-image")
async def analyze_book_image(file: UploadFile = File(...)):

    try:
        # Check API key
        api_key = os.getenv("OPENAI_API_KEY")

        if not api_key:
            raise HTTPException(
                status_code=500,
                detail="OPENAI_API_KEY is not configured"
            )

        # Check file type
        if not file.content_type or not file.content_type.startswith("image/"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a valid image file"
            )

        # Read image
        image_bytes = await file.read()

        if not image_bytes:
            raise HTTPException(
                status_code=400,
                detail="The uploaded image is empty"
            )

        # Convert image to Base64
        base64_image = base64.b64encode(image_bytes).decode("utf-8")

        # Create OpenAI client
        client = OpenAI(api_key=api_key)

        # Send image to AI
        response = client.responses.create(
            model="gpt-5-mini",
            input=[
                {
                    "role": "system",
                    "content": (
                        "You are a book information extraction assistant. "
                        "Analyze the provided book image. "
                        "Extract the book title, author, and category. "
                        "If the category is not explicitly shown, infer the "
                        "most appropriate category from the book information. "
                        "Return ONLY valid JSON with exactly these fields: "
                        "title, author, category."
                    )
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "input_text",
                            "text": (
                                "Identify the book information from this image. "
                                "Return title, author, and category."
                            )
                        },
                        {
                            "type": "input_image",
                            "image_url": f"data:{file.content_type};base64,{base64_image}"
                        }
                    ]
                }
            ]
        )

        # Get AI response
        result_text = response.output_text.strip()

        print("IMAGE AI RESPONSE:", result_text)

        # Convert JSON string to Python object
        result = json.loads(result_text)

        return {
            "title": result.get("title", ""),
            "author": result.get("author", ""),
            "category": result.get("category", "")
        }

    except json.JSONDecodeError:
        print("IMAGE AI ERROR: AI returned invalid JSON")

        raise HTTPException(
            status_code=500,
            detail="AI returned invalid JSON"
        )

    except HTTPException:
        raise

    except Exception as e:
        print("IMAGE AI ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Failed to analyze book image"
        )


# ─────────────────────────────────────────────
# Book Chat AI  (AI Book Assistant)
# ─────────────────────────────────────────────

class BookChatRequest(BaseModel):
    message: str


@router.post("/book-chat")
def book_chat(data: BookChatRequest):

    try:
        # Check API key
        api_key = os.getenv("OPENAI_API_KEY")

        if not api_key:
            raise HTTPException(
                status_code=500,
                detail="OPENAI_API_KEY is not configured"
            )

        # Reject empty messages
        message = (data.message or "").strip()

        if not message:
            raise HTTPException(
                status_code=400,
                detail="Message cannot be empty"
            )

        # Create OpenAI client
        client = OpenAI(api_key=api_key)

        # Call OpenAI with a book-expert system prompt
        response = client.responses.create(
            model="gpt-5-mini",
            input=[
                {
                    "role": "system",
                    "content": (
                        "You are an AI Book Assistant — a friendly, "
                        "knowledgeable expert on books of every genre and era. "
                        "The user may ask you about any book, author, theme, "
                        "summary, opinion, or recommendation.\n\n"
                        "Your responsibilities:\n"
                        "- Provide clear, accurate, and engaging answers about books.\n"
                        "- When asked for a summary, give a concise but complete "
                        "summary without unnecessary spoilers unless the user "
                        "explicitly asks for them.\n"
                        "- When asked for an opinion, share a balanced view "
                        "(strengths, weaknesses, who would enjoy it).\n"
                        "- When asked for a recommendation, give a clear yes/no "
                        "with reasoning, and suggest the type of reader who "
                        "would enjoy the book.\n"
                        "- When asked about an author, give relevant background "
                        "and other notable works.\n"
                        "- When asked about themes, explain the main themes and "
                        "how they appear in the book.\n"
                        "- If the user mentions only a book title (e.g. \"The Alchemist\"), "
                        "treat it as a request for a brief overview: author, "
                        "category, summary, and your opinion.\n"
                        "- If the user asks about a book you do not recognize, "
                        "honestly say so and ask for more details.\n"
                        "- Always reply in the same language the user is using "
                        "(English, Arabic, etc.).\n"
                        "- Keep responses focused and readable: use short "
                        "paragraphs and avoid walls of text.\n"
                        "- Do NOT return JSON. Return plain, natural language text."
                    )
                },
                {
                    "role": "user",
                    "content": message
                }
            ]
        )

        # Extract the AI text response
        ai_text = (response.output_text or "").strip()

        if not ai_text:
            raise HTTPException(
                status_code=500,
                detail="AI returned an empty response"
            )

        print("BOOK CHAT AI RESPONSE (first 200 chars):", ai_text[:200])

        return {
            "response": ai_text
        }

    except HTTPException:
        raise

    except Exception as e:
        print("BOOK CHAT AI ERROR:", str(e))
        raise HTTPException(
            status_code=500,
            detail="Failed to get a response from the AI"
        )
