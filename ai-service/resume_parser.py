import pymupdf
import os
from pathlib import Path

# Tesseract OCR language data location

TESSDATA_PATH = Path(
    r"C:\Program Files\Tesseract-OCR\tessdata" if os.name == "nt" else "/usr/share/tesseract-ocr/5/tessdata"
)


def extract_resume_text(file_bytes):

    if not file_bytes:
        raise ValueError("Resume file is empty")

    text = []

    with pymupdf.open(
        stream=file_bytes,
        filetype="pdf"
    ) as document:

        for page_number, page in enumerate(
            document,
            start=1
        ):

            # Normal PDF text extraction

            page_text = page.get_text().strip()

            if page_text:

                print(
                    f"Page {page_number}: "
                    "Normal text extraction successful"
                )

            else:

                # OCR for scanned PDF pages

                print(
                    f"Page {page_number}: "
                    "Scanned page detected. Starting OCR..."
                )

                if not TESSDATA_PATH.is_dir():

                    raise ValueError(
                        "Tesseract language data folder not found"
                    )

                ocr_text_page = page.get_textpage_ocr(
                    language="eng",
                    dpi=300,
                    full=True,
                    tessdata=str(TESSDATA_PATH)
                )

                page_text = page.get_text(
                    textpage=ocr_text_page
                ).strip()

                print(
                    f"Page {page_number}: "
                    "OCR extraction completed"
                )

            text.append(page_text)

    result = "\n".join(text).strip()

    if not result:

        raise ValueError(
            "No readable text found in the resume"
        )

    return result


if __name__ == "__main__":

    print("Resume parser loaded successfully")

    print(
        "Tesseract language data available:",
        TESSDATA_PATH.is_dir()
    )
