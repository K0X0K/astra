# Manual Testing - Went over all abilities of the application from the view of a user (driver & manager)
# Note: When using the mobile application, some networks have security that can interfere. DSU's networks are one. I would suggest using a home or guest network. 
Manager:
- Able to create Accounts (Successfully created 10)
    - All information is required
- Able to create Customers (Successfully created 20)
    - All information is required
- Able to create Deliveries (Successfully created 50)
    - Stop number is not required
- Dashboard is functioning as expected
    - Able to search deliveries by: date, delivery status, and driver
    - Able to view the current status of each delivery
    - Able to view delivery on a map
    - Able to view the picture of proof from 'delivered' deliveries
- Returns are able to be Approved or Rejected
    - All 10 returns filed by drivers appeared
- Manifest is able to be printed
    - Displays QR codes for each delivery
    - Deliveries grouped by Driver then by Customer
    - Able to display manifests of different dates

Driver:
- Dashboard operating as expected
    - Able to mark a delivery as 'delivered', 'partial', or 'missed'
    - Able to scan QR code from camera or from a saved photo
    - Saves the location of the device as the location of delivery
    - Accepts a photo of proof & customer signiture (typed)
        - All information in the delivery confirmation is required
    - Able to search deliveries by: date, delivery status, and driver
    - Able to view the current status of each delivery
- Returns can be filed (Successfully created 10)
    - Restricted by the status of delivery: 'delivered' or 'partial'
    - All information is required
- Manifest shows only the Driver's stops
    - Able to see the manifest of different days
    - Manifest is ordered by stop
    - Able to print manifest

Login:
- Secure again use of SQL queries
- Doesn't allow non-users to access
