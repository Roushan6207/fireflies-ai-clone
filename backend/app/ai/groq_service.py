import json
import logging
from typing import Dict, Any, List
from groq import Groq
from app.config import settings

logger = logging.getLogger(__name__)

class GroqService:
    def __init__(self):
        self.client = Groq(api_key=settings.groq_api_key)
        self.model = "llama-3.3-70b-versatile"  # or llama-3.1-8b-instant based on speed/quality needs

    def _get_json_completion(self, system_prompt: str, user_prompt: str) -> Dict[str, Any]:
        """Helper to get a JSON response from Groq."""
        try:
            chat_completion = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                model=self.model,
                temperature=0.2,
                response_format={"type": "json_object"},
            )
            response_text = chat_completion.choices[0].message.content
            return json.loads(response_text)
        except Exception as e:
            logger.error(f"Groq API Error: {str(e)}")
            raise e

    def generate_meeting_intelligence(self, transcript_text: str) -> Dict[str, Any]:
        """
        Generates summary, decisions, risks, next steps, follow up questions, and tags
        from a raw transcript.
        """
        system_prompt = """You are an expert AI meeting assistant. 
Analyze the provided meeting transcript and extract the following information in JSON format:
{
  "overview": "A concise 2-3 sentence executive summary of the meeting.",
  "key_points": ["Point 1", "Point 2"],
  "decisions": ["Decision 1"],
  "risks": ["Risk 1"],
  "next_steps": ["Next step 1"],
  "follow_up_questions": ["Question 1"],
  "tags": ["Tag1", "Tag2"]
}
Ensure the response is valid JSON. Keep points concise and professional."""

        user_prompt = f"Transcript:\n\n{transcript_text}"
        return self._get_json_completion(system_prompt, user_prompt)

    def extract_action_items(self, transcript_text: str) -> List[Dict[str, Any]]:
        """
        Extracts action items from the transcript.
        """
        system_prompt = """You are an expert AI meeting assistant.
Extract all action items or tasks from the meeting transcript.
Respond with a valid JSON object containing an array of items under the key "action_items":
{
  "action_items": [
    {
      "text": "The description of the task",
      "assignee_name": "Name of the person assigned (or 'Unassigned')",
      "priority": "High, Medium, or Low",
      "confidence": 100
    }
  ]
}
If no action items are found, return an empty array for "action_items".
"""
        user_prompt = f"Transcript:\n\n{transcript_text}"
        result = self._get_json_completion(system_prompt, user_prompt)
        return result.get("action_items", [])

    def chat(self, transcript_text: str, query: str) -> str:
        """
        RAG over transcript logic using a standard chat completion.
        """
        try:
            chat_completion = self.client.chat.completions.create(
                messages=[
                    {"role": "system", "content": "You are a helpful AI assistant analyzing a meeting transcript. Answer the user's questions based ONLY on the provided transcript context. If the answer is not in the transcript, say 'I cannot answer this based on the transcript.'"},
                    {"role": "user", "content": f"Transcript Context:\n\n{transcript_text}\n\nQuestion: {query}"},
                ],
                model=self.model,
                temperature=0.3,
            )
            return chat_completion.choices[0].message.content
        except Exception as e:
            logger.error(f"Groq Chat Error: {str(e)}")
            raise e

groq_service = GroqService()
