import qrcode
import os

def generate_expo_qr(url, filename):
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    
    # Save to the artifacts directory so it can be viewed by the user
    output_path = os.path.join(r"C:\Users\ASUS\.gemini\antigravity\brain\0bf4f9a6-6fc8-4b8d-aa2a-7afaafb688e8", filename)
    img.save(output_path)
    print(f"QR Code saved to {output_path}")

if __name__ == "__main__":
    # The URL from the terminal (usually exp://192.168.1.112:8081)
    # I will update this if I find a different one in the terminal
    expo_url = "exp://192.168.1.112:8081"
    generate_expo_qr(expo_url, "expo_go_qr.png")
