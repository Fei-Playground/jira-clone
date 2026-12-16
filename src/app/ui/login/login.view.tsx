import { Form, useActionData, useNavigation } from "react-router";
import cx from "classix";
import { Button } from "@app/components/button";
import type { ActionData } from "@app/routes/login";

export const LoginView = (): JSX.Element => {
  const actionData = useActionData() as ActionData | undefined;
  const navigation = useNavigation();

  const errors = actionData?.errors;
  const isSubmitting = navigation.state !== "idle";

  const inputClass = (hasError: boolean): string =>
    cx(
      "mt-1 w-full rounded bg-background-input p-2 font-primary text-font outline outline-2",
      "placeholder:text-font-subtlest hover:bg-background-input-hovered focus:bg-background-input-pressed",
      hasError ? "outline-border-danger" : "outline-border-input"
    );

  return (
    <div className="mx-auto max-w-[400px] pt-[10vh]">
      <h1 className="font-primary-black text-5xl text-font">Sign in</h1>
      <h2 className="mb-8 mt-3 font-primary-light text-lg text-font-subtle">
        Sign in to see your projects. You can sign out from the header.
      </h2>
      <Form method="post" className="w-full">
        <div className="mb-4">
          <label
            htmlFor="username"
            className="font-primary-light text-sm text-font-subtle"
          >
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            defaultValue={actionData?.username}
            placeholder="admin"
            aria-invalid={Boolean(errors?.username)}
            aria-describedby={errors?.username ? "username-error" : undefined}
            className={inputClass(Boolean(errors?.username))}
          />
          {errors?.username && (
            <span
              id="username-error"
              className="mt-1 block font-primary-light text-sm text-font-danger"
            >
              {errors.username}
            </span>
          )}
        </div>
        <div className="mb-4">
          <label
            htmlFor="password"
            className="font-primary-light text-sm text-font-subtle"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors?.password)}
            aria-describedby={errors?.password ? "password-error" : undefined}
            className={inputClass(Boolean(errors?.password))}
          />
          {errors?.password && (
            <span
              id="password-error"
              className="mt-1 block font-primary-light text-sm text-font-danger"
            >
              {errors.password}
            </span>
          )}
        </div>
        <Button
          type="submit"
          name="_action"
          value="signIn"
          disabled={isSubmitting}
          aria-label="Sign in"
          className="w-full"
        >
          Sign in
        </Button>
        {errors?.credentials && (
          <p
            role="alert"
            className="mt-3 font-primary-light text-sm text-font-danger"
          >
            {errors.credentials}
          </p>
        )}
      </Form>
    </div>
  );
};
