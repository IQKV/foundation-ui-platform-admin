import { notifications } from "@mantine/notifications";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { IconCheck, IconX } from "@tabler/icons-react";
import { createElement } from "react";
import type { UseMutationOptions } from "@tanstack/react-query";

export interface FormMutationNotification {
  title: string;
  message: string;
  /** Defaults to "green" for success, "red" for error. */
  color?: string;
}

export interface UseFormMutationOptions<TData, TVariables> {
  mutationFn: UseMutationOptions<TData, Error, TVariables>["mutationFn"];
  /** Query keys to invalidate on success. Each entry is one queryKey tuple. */
  invalidateKeys?: readonly (readonly unknown[])[];
  onSuccess?: (data: TData, variables: TVariables) => void | Promise<void>;
  successNotification: FormMutationNotification;
  errorNotification: FormMutationNotification;
}

/**
 * Thin wrapper around useMutation that handles the repetitive
 * notifications.show + queryClient.invalidateQueries pattern
 * shared by every feature mutation hook in this codebase.
 */
export function useFormMutation<TData, TVariables>({
  mutationFn,
  invalidateKeys,
  onSuccess,
  successNotification,
  errorNotification,
}: UseFormMutationOptions<TData, TVariables>) {
  const queryClient = useQueryClient();

  return useMutation<TData, Error, TVariables>({
    mutationFn,
    onSuccess: async (data, variables) => {
      notifications.show({
        title: successNotification.title,
        message: successNotification.message,
        color: successNotification.color ?? "green",
        icon: createElement(IconCheck, { size: 16 }),
      });
      if (invalidateKeys) {
        for (const queryKey of invalidateKeys) {
          void queryClient.invalidateQueries({ queryKey: queryKey as unknown[] });
        }
      }
      await onSuccess?.(data, variables);
    },
    onError: () => {
      notifications.show({
        title: errorNotification.title,
        message: errorNotification.message,
        color: errorNotification.color ?? "red",
        icon: createElement(IconX, { size: 16 }),
      });
    },
  });
}
