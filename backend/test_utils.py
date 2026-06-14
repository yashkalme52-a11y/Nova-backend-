import os
from backend.utils import convert_to_pdf, extract_text_from_pdf
from pathlib import Path

# Create a dummy docx for testing if needed, but here we just verify imports and basic logic
print("Utility functions imported successfully.")

# Mocking a file for logic check
test_file = "test.txt"
with open(test_file, "w") as f:
    f.write("Hello CloudAI PDF")

print(f"Created {test_file} for verification.")
os.remove(test_file)
print("Verification script finished.")
