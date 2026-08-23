"""
FastAPI Backend for AI Resume Assistant

This backend provides API endpoints for resume generation and processing.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
import os
import google.generativeai as genai

# Load environment variables from .env file
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="AI Resume Assistant API",
    description="Backend API for resume generation with AI",
    version="1.0.0",
)

# Configure CORS to allow requests from Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # Next.js dev server
        "http://127.0.0.1:3000",  # Alternative localhost
    ],
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Allow all headers
)


# Pydantic models for request and response validation
class ResumeGenerationRequest(BaseModel):
    """Request model for resume generation"""
    resume_text: str = Field(..., min_length=1, description="The user's existing resume text")
    job_description: str = Field(..., min_length=1, description="The target job description")


class ResumeGenerationResponse(BaseModel):
    """Response model for generated resume"""
    tailored_resume: str = Field(..., description="The AI-tailored resume text")


# Root endpoint - basic status check
@app.get("/")
async def root() -> dict[str, str]:
    """
    Root endpoint to verify the API is running.

    Returns:
        dict: Status message
    """
    return {"status": "FastAPI backend is running"}


# Health check endpoint
@app.get("/health")
async def health_check() -> dict[str, str]:
    """
    Health check endpoint for monitoring and load balancers.

    Returns:
        dict: Health status
    """
    return {"status": "ok"}


# Example endpoint showing environment variable usage
@app.get("/api/config")
async def get_config() -> dict[str, bool]:
    """
    Check if required environment variables are configured.

    Returns:
        dict: Configuration status
    """
    return {
        "gemini_configured": bool(os.getenv("GEMINI_API_KEY")),
        "supabase_configured": bool(os.getenv("SUPABASE_URL") and os.getenv("SUPABASE_KEY")),
    }


@app.post("/generate-resume", response_model=ResumeGenerationResponse)
async def generate_resume(request: ResumeGenerationRequest) -> ResumeGenerationResponse:
    """
    Generate a tailored resume using Google's Gemini AI.

    This endpoint takes an existing resume and a job description, then uses
    Gemini to tailor the resume to better match the job requirements while
    maintaining truthfulness and ATS-friendly formatting.

    Args:
        request: ResumeGenerationRequest containing resume_text and job_description

    Returns:
        ResumeGenerationResponse with the tailored resume text

    Raises:
        HTTPException: 400 if input validation fails
        HTTPException: 500 if API key is missing or Gemini API call fails
    """

    # Validate that required fields are not empty
    if not request.resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="resume_text cannot be empty. Please provide your existing resume."
        )

    if not request.job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="job_description cannot be empty. Please provide the target job description."
        )

    # Check if Gemini API key is configured
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    if not gemini_api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is not configured. Please set it in the .env file."
        )

    try:
        # Configure Gemini API with the API key
        genai.configure(api_key=gemini_api_key)

        # Initialize the Gemini model
        # IMPORTANT: Using gemini-3.6-flash (FREE TIER model from Google AI Studio)
        # This model is available with generous free tier limits and does NOT require billing
        # Do NOT change to pro models without explicit confirmation
        model = genai.GenerativeModel('gemini-3.6-flash')

        # Craft a detailed prompt for resume tailoring
        prompt = f"""You are an expert resume writer and career coach. Your task is to tailor an existing resume to better match a specific job description.

**IMPORTANT GUIDELINES:**
1. Keep all information TRUTHFUL - do not invent fake experience, skills, or achievements
2. Reorganize and emphasize relevant experience that matches the job requirements
3. Adjust wording to include keywords from the job description (while staying accurate)
4. Keep the resume ATS-friendly (Applicant Tracking System compatible)
5. Maintain professional formatting and clear structure
6. Preserve all dates, company names, and factual details
7. Enhance bullet points to highlight relevant accomplishments
8. Keep the tone professional and concise

**EXISTING RESUME:**
{request.resume_text}

**TARGET JOB DESCRIPTION:**
{request.job_description}

**YOUR TASK:**
Rewrite the resume above to better align with the job description. Focus on:
- Highlighting relevant skills and experience that match the job requirements
- Using keywords from the job description naturally throughout the resume
- Emphasizing accomplishments that demonstrate the required qualifications
- Maintaining truthfulness - only reorganize and reword existing information

Output ONLY the tailored resume text, with no additional commentary or explanations."""

        # Call the Gemini API to generate the tailored resume
        response = model.generate_content(prompt)

        # Extract the generated text from the response
        if not response.text:
            raise HTTPException(
                status_code=500,
                detail="Gemini API returned an empty response. Please try again."
            )

        tailored_resume = response.text.strip()

        return ResumeGenerationResponse(tailored_resume=tailored_resume)

    except Exception as e:
        # Log the error for debugging (in production, use proper logging)
        print(f"Error during resume generation: {str(e)}")

        # Return a user-friendly error message
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate resume: {str(e)}"
        )


# Entry point for running with `python main.py`
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
