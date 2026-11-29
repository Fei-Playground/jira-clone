import { Form } from "react-router";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { FaPowerOff } from "react-icons/fa";
import cx from "classix";
import { useUserStore } from "@app/store/user.store";
import { UserAvatar } from "@app/components/user-avatar";
import { Button } from "@app/components/button";

export const UserProfile = (): JSX.Element => {
  const { user } = useUserStore();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`Open user menu for ${user.name}`}
        className="ml-1 rounded-full outline outline-2 outline-border-disabled hover:outline-border-brand focus-visible:outline-border-brand"
      >
        <UserAvatar decorative {...user} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={5}
          className={cx(
            "z-50 rounded bg-elevation-surface-overlay shadow-md",
            "radix-side-bottom:animate-slide-down radix-side-top:animate-slide-up"
          )}
        >
          <div className="flex flex-col items-center p-3">
            <UserAvatar decorative {...user} size={80} />
            <span className="mt-2 text-lg text-font">{user.name}</span>
          </div>
          <DropdownMenu.Separator className="h-px bg-border" />
          <Form
            action="action/logout"
            method="post"
            className="select-none p-1"
          >
            {/* The button is the menu item itself so it can be reached and
                activated with the keyboard. preventDefault on select keeps the
                menu mounted until the form has been submitted. */}
            <DropdownMenu.Item asChild onSelect={(e) => e.preventDefault()}>
              <Button
                color="danger"
                variant="subtlest"
                type="submit"
                className="w-full data-[highlighted]:outline data-[highlighted]:outline-2 data-[highlighted]:outline-border-brand"
              >
                <FaPowerOff aria-hidden="true" />
                <span>Log out</span>
              </Button>
            </DropdownMenu.Item>
          </Form>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};
