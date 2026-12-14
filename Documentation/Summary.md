# Project Overview
Astra OS is a delivery management system designed for small distributors. The primary purpose is to simplify daily operations by providing managers with tools to organize orders, assign drivers, create daily manifests, and monitor delivery progress. The system was designed with two user roles: managers and drivers. 
The manager interface provides the ability to create and manage orders, assign deliveries, generate daily manifests for all drivers, and monitor the status of deliveries. 
The driver interface provides access through both computer and mobile devices, allowing for ease of use when in the field. Additionally, its functionalities allow the driver to view their assigned stops and related information, a digital manifest containing the QR codes for each delivery, as well as record the outcomes of deliveries and file returns.


# Technical Decisions & Rationale
Frontend:
    React, JSX, and CSS were used to develop Astra's interactive and responsive user interface. These allowed the team to create reusable interface components while maintaining flexibility in the application's design.
    Midway through development a mock server was implemented momentarily while the true server was still being set up. This allowed interface functionally to be tested while the backend was still in development.
Backend:
    Node.js, Express, and better-sqlite3 were selected for backend and database development. Express provided the framework for handling API requests, while better-sqlite3 provided a way to store and retrieve application data. Additionally, these technologies were chosen partly because our team had the most experience working with them. 


# Lessons Learned
Martina - 
    Through this project, I learned how to create responsive user interfaces that work across different devices, as well as how to test and debug applications to identify and resolve issues. I was also able to gain more experience in using GitHub to manage code changes and collaborate with developers. This project helped me better understand the importance of communications and teamwork when developing an application with multiple contributors.

Ethan - 
    I was able to build upon my previous experience in development using Node.js and Express, as well as managing application data through SQLite. I was able to learn more and gain a better understanding of how different parts of an application must work together in order to provide a functional system.

Dax - Through this project, I was able to better understand how web applications work and how the frontend communicates with the backend to fetch and display data. I also gained experience working with databases and connecting different parts of an application. Additionally, I learned how to build and test frontend functionality using a mock server while the actual backend was still being developed.


Savanna - 
    I was able to gain experience with manual and automatic software testing. Primarily, I learned how to write tests for frontend functionality and server operations as well as how those tests can identify errors and verify the existing functions of a system.


# Summary of Contribution

Martina - UI Design
    My contribution to Astra OS focused on improving and testing the user interface. I redesigned the homepage, login page, and dashboard using CSS and JSX. I conducted manual testing to check navigation, visual consistency, responsiveness, and usability. I also ran production builds to check for compilation errors. Overall, my goal was to improve the user experience while maintaining the application's existing functionality

Ethan - Database & Backend Development
    My contribution focused on establishing the initial backend foundations and developing API functionality. A major part of my work involved connecting the server to the database so that orders could be created, stored, retrieved, and displayed within the application. I primarily focused on order management and database communication rather than authentication or QR code functionality

Dax - Database & frontend Development
    My main contribution to this project involved database design and frontend functionality. I worked on the dashboard and manifest sections of the application, helping connect the interface with the data needed to display delivery information. Initially, I created a mock server using AI to support the development and testing of these features while the actual backend was still being developed. Once the backend was ready, the mock server files were replaced with the actual server implementation

Savanna - Testing & Documentation
    My primary responsibilities involved manual testing and establishing some automated testing for both the frontend and server. I worked to identify issues and verify application functionality. Following the final integration of the team's code, I also made a few minor adjustments to display components and implemented the ability for drivers to view their own digital manifests. Additionally, I was the one to put together our testing documentation and this summary.

# AI Disclosure
Martina - 
    AI was used as a supporting tool for UI design, frontend code modifications, and troubleshooting. The suggested changes were reviews and tested to ensure they aligned with the project's requirements

Ethan - 
    AI was not used.


Dax - AI was used initially to build a mock server for the .cjs file to run and for the testing of Dashboard and Manifest part of the project. Also later those server files were replaced with actual backend files. 


Savanna - 
    AI was used to check my own work. Namely: find errors within my code when compiling failed, or errors that occurred during runtime, as well as checking the grammar and spelling within my written documents.
