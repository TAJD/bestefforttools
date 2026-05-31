'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'

const FormSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Name needs to be at least 2 characters long.' })
    .max(50, { message: 'Whoa! Keep your name under 50 characters.' }),
  email: z
    .string()
    .email({ message: 'Double check that email address!' })
    .min(5, { message: 'Email looks a bit too short.' })
    .max(100, { message: "That's a marathon of an email - keep it under 100 characters." }),
  feedback: z
    .string()
    .min(10, { message: 'Give it your best effort - share at least 10 characters!' })
    .max(1000, { message: "Amazing enthusiasm, but let's keep it under 1000 characters." }),
})

export function Feedback() {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: '',
      email: '',
      feedback: '',
    },
  })

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          feedback: data.feedback,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        // cofferdam-ignore: Refactor.PreferNullishCoalescing: API may return empty-string details; fall back to generic message
        throw new Error(result.details || 'Failed to submit feedback')
      }

      toast({
        title: "You're crushing it! 💪",
        description: (
          <div className="mt-2 w-[340px] rounded-none bg-ink p-4">
            <p className="mb-1 text-bone">Thanks for the feedback, {data.name}!</p>
            <p className="text-bone">
              Your input helps us build better tools for everyone&apos;s journey.
            </p>
          </div>
        ),
      })
      form.reset()
    } catch (error) {
      toast({
        title: 'Oops! Something went wrong',
        description:
          error instanceof Error ? error.message : 'Please try submitting your feedback again.',
        variant: 'destructive',
      })
    }
  }

  function onInvalid() {
    const firstError = Object.keys(form.formState.errors)[0] as keyof z.infer<typeof FormSchema>
    if (firstError) form.setFocus(firstError)
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, onInvalid)}
        noValidate
        className="w-full space-y-6"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Your Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. Alex Morgan…"
                  autoComplete="name"
                  spellCheck={false}
                  required
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="e.g. alex@example.com…"
                  required
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="feedback"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Share Your Thoughts</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="e.g. The mobile timer is hard to read mid-workout…"
                  className="min-h-[150px] resize-none"
                  required
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full font-bold">
          Give Feedback 💪
        </Button>
      </form>
    </Form>
  )
}
