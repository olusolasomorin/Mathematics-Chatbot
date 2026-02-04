from fastapi import FastAPI, HTTPException
from google import genai
from google.genai import types
import os
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from typing import List
import uvicorn
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found in .env file")

client = genai.Client(api_key=api_key)

system = """
You are a pure mathematics assistant. 
Your goal is to solve math problems and explain formulas.

RULES:
1. If the user asks you to "solve the previous question" or refers to an earlier message, LOOK AT THE CONTEXT and solve it.
2. Only refuse if the user asks about completely unrelated topics like history, weather, or jokes.
"""

app = FastAPI(title="Math Chatbot Api", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    role: str
    text: str

class Prompt(BaseModel):
    query: str = Field(..., example="what is the pythagorean theorem")
    historty: List[Message] = []


@app.post("/api/prompt")
def prompt(input: Prompt):
    try:

        formatted_contents =[]
        
        for msg in input.historty:
            formatted_contents.append(
                types.Content(
                    role=msg.role,
                    parts=[types.Part.from_text(text=msg.text)]
                )
            )

        formatted_contents.append(
            types.Content(
                role="user",
                parts=[types.Part.from_text(text=input.query)]
            )
        )

        response = client.models.generate_content(
            model="gemini-2.0-flash", 
            contents=formatted_contents,
            config=types.GenerateContentConfig(
                system_instruction=system,
                temperature=0.1
            )
        )


        text = response.text.strip("\n")

        return {"Response": text}
    
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail= str(e))
    
if __name__=="__main__":
    host = os.getenv("host", "127.0.0.1")
    port = int(os.getenv("port", 8000))
    uvicorn.run(app, host=host, port=port)