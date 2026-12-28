import { NextResponse, NextRequest } from 'next/server'
const nodemailer = require('nodemailer');

// Handles POST requests to /api

export async function POST(request) {
    const username = "thebreadfactorypondy@gmail.com";
    const password = process.env.GMAIL_PASSKEY;
    const myEmail = "thebreadfactorypondy@gmail.com";

    const formData = await request.formData()
    const name = formData.get('name')
    const email = formData.get('email')
    const mobile = formData.get('mobile')
    const message = formData.get('message')

    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        auth: {

            user: username,
            pass: password
        }
    });

    try {

        const mail = await transporter.sendMail({
            from: username,
            to: myEmail,
            replyTo: email,
            subject: `Website Query from Customer: ${email}`,
            text: `Name: ${name}
Email: ${email}
Mobile: ${mobile}
Message: ${message}`,
        })

        return NextResponse.json({ message: "Success: email was sent" })

    } catch (error) {
        console.log(error)
       return NextResponse.json({ message: "COULD NOT SEND MESSAGE" }, { status: 500 })
    }
    
}