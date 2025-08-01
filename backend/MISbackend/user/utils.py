import base64
from Crypto.Cipher import AES
import urllib.parse

def pad_base64(data: str) -> bytes:
    # Fix base64 padding
    data += '=' * (-len(data) % 4)
    return base64.b64decode(data)

def decrypt_user_info(encrypted_url_data, base64_key):
    # Decode Laravel key (already base64)
    key = base64.b64decode(base64_key)

    # Fix URL encoding and base64 padding
    encrypted_data = pad_base64(encrypted_url_data)

    # Laravel prepends IV (16 bytes)
    iv = encrypted_data[:16]
    ciphertext = encrypted_data[16:]

    cipher = AES.new(key, AES.MODE_CBC, iv)

    decrypted = cipher.decrypt(ciphertext)

    # Remove PKCS7 padding
    pad_len = decrypted[-1]
    json_data = decrypted[:-pad_len].decode('utf-8')
    import json
    return json.loads(json_data)