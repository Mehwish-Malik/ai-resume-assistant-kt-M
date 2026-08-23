import sys
sys.path.insert(0, '.')

# Read the source file directly
with open('main.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Find all occurrences of GenerativeModel
import re
matches = re.findall(r"GenerativeModel\(['\"]([^'\"]+)['\"]\)", content)
print("Model names found in main.py source file:")
for match in matches:
    print(f"  - {match}")
