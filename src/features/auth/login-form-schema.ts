import * as z from "zod";

export const loginFormFields = {
    email: "email",
    password: "password",
}

// Firebase wymaga co najmniej 6 znaków hasła przy rejestracji
const MIN_PASSWORD_LENGTH = 6;

export const loginFormSchema = z.object({
    email: z.email("Enter a valid email address"),
    password: z.string().min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`),
});

export type LoginFormSchema = z.infer<typeof loginFormSchema>;
export type LoginFormInput = z.input<typeof loginFormSchema>;
