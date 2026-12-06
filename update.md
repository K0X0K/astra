Manager dashboard (/dashboard.html):
Boxes for Total, Delivered, Pending, Partial and Missed for the chosen day
Date filter (starts on today) and status filter
Refreshes by itself every 15 seconds, or click Refresh
View proof shows the delivery photo, who signed and a map link
Daily manifest:
One sheet per driver for the chosen date
Orders for the same store are grouped into one stop
Each order has its own QR code
Print button prints one driver per page, black and white
Driver delivery page:
Driver scans the QR with the phone camera and the delivery opens
Driver adds a photo and signature, then saves
Location is saved when the phone allows it
Partial and Missed need a reason
Phone needs to be on the same Wi-Fi as the computer
Open the Manifest. The line under Print manifest shows the address the QR codes open
Scan a QR with the phone Camera app and log in as the driver for that stop
Add a photo and signature and save. The manager dashboard updates within 15 seconds
The routes the dashboard uses are listed at the top of server/mock-server.cjs. server.js needs these routes and tables for users, customers and stops before we can remove the mock.
