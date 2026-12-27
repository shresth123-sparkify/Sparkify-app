import { Eye, EyeOff } from 'lucide-react-native'
import { useState } from 'react'
import { Pressable, ScrollView, TextInput } from 'react-native'
import { XStack, YStack } from 'tamagui'

import { BottomSheet } from '@/components/ui/BottomSheet'
import { PressScale } from '@/components/ui/PressScale'
import { BodyStrong, Supporting } from '@/components/ui/Typography'
import { fontFamilies } from '@/theme/fonts'
import { radii } from '@/theme/radii'
import { useAppTheme } from '@/theme/ThemeContext'

/** Shortest new password the form accepts. */
const MIN_LENGTH = 8

/**
 * Change password: current, new, and the new one again. Problems show under
 * the field they belong to once the student taps the button, then update as
 * they type. There is no school server yet, so success only closes the sheet.
 */
export function PasswordSheet({ open, onClose, onChanged }: { open: boolean; onClose: () => void; onChanged: () => void }) {
  return (
    <BottomSheet open={open} title="Change password" onClose={onClose}>
      {/* A fresh, empty form every time the sheet opens. */}
      {open ? <PasswordForm onChanged={onChanged} /> : null}
    </BottomSheet>
  )
}

type Errors = { current?: string; next?: string; again?: string }

function check(current: string, next: string, again: string): Errors {
  const errors: Errors = {}
  if (!current) errors.current = 'Enter the password you use now.'
  if (next.length < MIN_LENGTH) errors.next = `Use at least ${MIN_LENGTH} characters.`
  else if (next === current) errors.next = 'Choose a password different from your current one.'
  if (!errors.next && again !== next) errors.again = "This doesn't match the new password. Type it again."
  return errors
}

function PasswordForm({ onChanged }: { onChanged: () => void }) {
  const { palette } = useAppTheme()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [tried, setTried] = useState(false)

  const errors = tried ? check(current, next, again) : {}
  const submit = () => {
    setTried(true)
    const found = check(current, next, again)
    if (!found.current && !found.next && !found.again) onChanged()
  }

  return (
    <>
      <ScrollView keyboardShouldPersistTaps="handled" style={{ flexShrink: 1 }}>
        <YStack gap={16}>
          <PasswordField
            label="Current password"
            value={current}
            onChange={setCurrent}
            error={errors.current}
            autoComplete="current-password"
            autoFocus
          />
          <PasswordField
            label="New password"
            hint={`At least ${MIN_LENGTH} characters`}
            value={next}
            onChange={setNext}
            error={errors.next}
            autoComplete="new-password"
          />
          <PasswordField
            label="New password again"
            value={again}
            onChange={setAgain}
            error={errors.again}
            autoComplete="new-password"
            onSubmit={submit}
          />
        </YStack>
      </ScrollView>

      <PressScale
        scaleTo={0.97}
        onPress={submit}
        accessibilityRole="button"
        android_ripple={{ color: palette.accentStrong }}
        containerStyle={{ marginTop: 20 }}
        style={{
          minHeight: 52,
          borderRadius: radii.md,
          overflow: 'hidden',
          backgroundColor: palette.accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <BodyStrong fontSize={16} color="accentInk">
          Change password
        </BodyStrong>
      </PressScale>
    </>
  )
}

function PasswordField({
  label,
  hint,
  value,
  onChange,
  error,
  autoComplete,
  autoFocus,
  onSubmit,
}: {
  label: string
  hint?: string
  value: string
  onChange: (v: string) => void
  error?: string
  autoComplete: 'current-password' | 'new-password'
  autoFocus?: boolean
  onSubmit?: () => void
}) {
  const { palette } = useAppTheme()
  const [shown, setShown] = useState(false)
  const Icon = shown ? EyeOff : Eye

  return (
    <YStack gap={6}>
      <BodyStrong>{label}</BodyStrong>
      <XStack
        alignItems="center"
        borderRadius={radii.md}
        borderWidth={error ? 2 : 1}
        borderColor={error ? 'danger' : 'line'}
        backgroundColor="card"
      >
        <TextInput
          value={value}
          onChangeText={onChange}
          secureTextEntry={!shown}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={autoFocus}
          returnKeyType={onSubmit ? 'done' : 'next'}
          onSubmitEditing={onSubmit}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          style={{
            flex: 1,
            minHeight: 52,
            paddingHorizontal: 14,
            fontFamily: fontFamilies.body,
            fontSize: 16,
            color: palette.ink,
          }}
        />
        <Pressable
          onPress={() => setShown((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          style={{ width: 52, minHeight: 52, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon size={20} color={palette.muted} strokeWidth={2} />
        </Pressable>
      </XStack>
      {error ? (
        <Supporting color="danger" aria-live="polite">
          {error}
        </Supporting>
      ) : hint ? (
        <Supporting>{hint}</Supporting>
      ) : null}
    </YStack>
  )
}
