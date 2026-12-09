# Canteen Billing Management System

A web-based billing system for a canteen, built with a claymorphism UI. It supports **cash** and **UPI** payments, receipts, order history and menu management.

## Features
- Tap menu items to build a bill, with category filters and quantity controls
- **Cash payment:** enter the amount received, get the change automatically
- **UPI payment:** shows the bill amount and a QR code to scan
- Printable receipt for every bill
- Orders tab: total, cash and UPI sales, plus full bill history
- Menu tab: add or delete items
- Light and dark mode, responsive on desktop and mobile
- Data saved in the browser (localStorage)

## Tech Stack
HTML5, CSS3, JavaScript (no frameworks or libraries)

## Project Structure
canteen/
├── index.html # page structure
├── style.css # claymorphism styling
├── script.js # billing logic and storage
└── gpay-qr.jpg # UPI QR code image


## How to Run
1. Keep all four files in the same folder.
2. Open `index.html` in any modern browser.

## Using Your Own UPI QR
Replace `gpay-qr.jpg` with your own QR image, keeping the same file name.

## Limitations
- Data is stored per browser and device, so it is not shared between devices
- The QR code is static and does not include the bill amount
- UPI payments are confirmed manually by the cashier
- No login, stock tracking or GST

## Team
1. Pragya Sinha (A7-09: 2602124),
2. Ansh Mishra (A7-20: 2601520), 
3. Tanishka Srivastav (A7-54: 2601566),
4. 4. Chandraveer Singh (A7-24: 2601763),
5. Harshvardhan Singh (A7-29: 2601938),
6. Aditya Yadav (A7-16: 2601922)
From A7 
Guided by Mr. Anupam Sir | GNIOT, Greater Noida
