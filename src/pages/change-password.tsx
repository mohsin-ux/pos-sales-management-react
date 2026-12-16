import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { PasswordInput } from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { getApiErrorMessage } from '@/lib/api';
import { authApi } from '@/lib/auth-api';
import { ROUTES } from '@/lib/constants';
import { changePasswordSchema, type ChangePasswordFormValues } from '@/lib/schemas';
import { useAuthStore } from '@/store/auth-store';

export function ChangePasswordPage() {
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDone, setIsDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      setIsDone(true);
      navigate(`${ROUTES.LOGIN}?changed=1`, { replace: true });
      queryClient.clear();
      clearUser();
      toast.success('Password changed. Please log in again.');
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not change password');

      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setError('currentPassword', { type: 'server', message });
      } else {
        setError('newPassword', { type: 'server', message });
      }
    },
  });

  if (!user && !isDone) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  const isPending = changePasswordMutation.isPending;

  return (
    <div className="flex h-dvh items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Change your password</CardTitle>
          <CardDescription>
            {user?.mustChangePassword
              ? 'You must change your password before continuing.'
              : 'Update your account password. You will be signed out after changing it.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
              changePasswordMutation.mutate({ currentPassword, newPassword }),
            )}
            noValidate
          >
            <FieldGroup>
              <Field data-invalid={Boolean(errors.currentPassword)}>
                <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
                  <PasswordInput
                    id="currentPassword"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.currentPassword)}
                    disabled={isPending}
                    {...register('currentPassword')}
                  />
                <FieldError errors={[errors.currentPassword]} />
              </Field>
              <Field data-invalid={Boolean(errors.newPassword)}>
                <FieldLabel htmlFor="newPassword">New password</FieldLabel>
                  <PasswordInput
                    id="newPassword"
                    autoComplete="new-password"
                    placeholder="8–32 characters"
                    aria-invalid={Boolean(errors.newPassword)}
                    disabled={isPending}
                    {...register('newPassword')}
                  />
                <FieldError errors={[errors.newPassword]} />
              </Field>
              <Field data-invalid={Boolean(errors.confirmPassword)}>
                <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
                  <PasswordInput
                    id="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Repeat your new password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    disabled={isPending}
                    {...register('confirmPassword')}
                  />
                <FieldError errors={[errors.confirmPassword]} />
              </Field>
              <Field>
                <Button type="submit" disabled={isPending}>
                  {isPending ? 'Updating...' : 'Change password'}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
