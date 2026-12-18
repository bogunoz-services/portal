import {observer} from "mobx-react-lite";
import {Controller, type UseFormReturn} from "react-hook-form";
import * as z from "zod";
import {Input} from "@/components/ui/input.tsx";
import {Field, FieldError, FieldGroup, FieldLabel} from "@/components/ui/field.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {en} from "@/text/en.ts";
import {loginFormPrefix} from "@/containers/pages/constants.ts";
import {loginFormFields, loginFormSchema} from "@/features/auth/login-form-schema.ts";

export type LoginFormMode = "login" | "register";

interface LoginFormProps {
    form: UseFormReturn<any, any, any>
    onSubmit: (data: z.infer<typeof loginFormSchema>) => Promise<void>
    mode: LoginFormMode
    onModeChange: (mode: LoginFormMode) => void
    isPending: boolean
    disabled: boolean
}

const LoginForm = observer((props: LoginFormProps) => {
    const {form, onSubmit, mode, onModeChange, isPending, disabled} = props;

    const isRegister = mode === "register";
    const texts = en.loginDialog.form;

    return (
        <form id={loginFormPrefix} onSubmit={form.handleSubmit(onSubmit)} noValidate>
            {/* fieldset blokuje pola, gdy trwa logowanie (także przez providera) */}
            <fieldset disabled={disabled}>
                <FieldGroup className="gap-4">
                    <Controller
                        name={loginFormFields.email}
                        control={form.control}
                        render={({field, fieldState}) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={`${loginFormPrefix}-${loginFormFields.email}`}>
                                    {texts.email}
                                </FieldLabel>
                                <Input
                                    {...field}
                                    id={`${loginFormPrefix}-${loginFormFields.email}`}
                                    type="email"
                                    autoComplete="email"
                                    placeholder={texts.emailPlaceholder}
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Controller
                        name={loginFormFields.password}
                        control={form.control}
                        render={({field, fieldState}) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={`${loginFormPrefix}-${loginFormFields.password}`}>
                                    {texts.password}
                                </FieldLabel>
                                <Input
                                    {...field}
                                    id={`${loginFormPrefix}-${loginFormFields.password}`}
                                    type="password"
                                    // menedżer haseł podpowie nowe hasło tylko przy rejestracji
                                    autoComplete={isRegister ? "new-password" : "current-password"}
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />
                    <Button type="submit" form={loginFormPrefix} className="w-full">
                        {isPending && <Spinner />}
                        {isPending
                            ? en.loginDialog.logIn
                            : isRegister ? texts.submitRegister : texts.submitLogin}
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                        {isRegister ? texts.haveAccount : texts.noAccount}{" "}
                        <button
                            type="button"
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                            onClick={() => onModeChange(isRegister ? "login" : "register")}
                        >
                            {isRegister ? texts.switchToLogin : texts.switchToRegister}
                        </button>
                    </p>
                </FieldGroup>
            </fieldset>
        </form>
    );
});

export default LoginForm;
