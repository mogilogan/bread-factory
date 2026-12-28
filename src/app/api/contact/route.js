import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { validateContactFields } from "@/lib/contactValidation";

// Handles POST requests to /api/contact

export async function POST(request) {
    let formData;
    try {
        formData = await request.formData();
    } catch {
        return NextResponse.json(
            { message: "Invalid form submission." },
            { status: 400 }
        );
    }

    const { values, errors, isValid } = validateContactFields({
        name: formData.get("name"),
        email: formData.get("email"),
        mobile: formData.get("mobile"),
        message: formData.get("message"),
    });

    if (!isValid) {
        return NextResponse.json(
            {
                message: "Please fix the highlighted fields and try again.",
                errors,
            },
            { status: 400 }
        );
    }

    const username = "thebreadfactorypondy@gmail.com";
    const password = process.env.GMAIL_PASSKEY;
    const myEmail = "thebreadfactorypondy@gmail.com";

    if (!password) {
        console.error("GMAIL_PASSKEY environment variable is not configured.");
        return NextResponse.json(
            { message: "Email service is temporarily unavailable. Please try again later." },
            { status: 500 }
        );
    }

    try {
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            auth: {
                user: username,
                pass: password,
            },
        });

        await transporter.sendMail({
            from: username,
            to: myEmail,
            replyTo: values.email,
            subject: `Website Query from Customer: ${values.email}`,
            text: `Name: ${values.name || "(Not provided)"}
Email: ${values.email}
Mobile: ${values.mobile}
Message: ${values.message}`,
        });

        return NextResponse.json({
            message: "Message successfully sent! We'll get back to you soon.",
        });
    } catch (error) {
        console.error("Contact form email error:", error);
        return NextResponse.json(
            { message: "Could not send your message right now. Please try again later." },
            { status: 500 }
        );
    }
}