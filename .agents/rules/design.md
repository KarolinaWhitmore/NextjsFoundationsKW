---
trigger: always_on
description: Brand blue for primary actions, white outline for secondary actions, white text on black, and black panels with an outline.
---

# Brand buttons

Primary actions use brand blue `#0D17D5`. Secondary actions use a white outline. `--primary` is the neutral theme token and turns white in dark mode, so it is not the brand color.

```tsx
// Bad: default Button uses bg-primary and turns white in dark mode
<Button type="submit">Send Message</Button>

// Good: brand fill for the main action, outline white for the alternate
<Button type="submit" variant="brand">Send Message</Button>
<Button type="button" variant="outline-white">Cancel</Button>
```

- Primary: `variant="brand"`, or `bg-brand text-brand-foreground`.
- Secondary: `variant="outline-white"` — white border, white text, transparent fill, `hover:bg-white/10`.

# Blue text on black

Blue text on a black or near-black background uses `#3172FF` (`text-[#3172FF]`).

```tsx
// Bad: text-blue-600 is too dark on a black page
<Link className="text-sm text-blue-600 hover:underline" href={`/${post.slug}`}>
  Read more →
</Link>

// Good: accessible blue for text on black
<Link className="text-sm text-[#3172FF] hover:underline" href={`/${post.slug}`}>
  Read more →
</Link>
```

# White text on black

Body and secondary text on a black or near-black background is white. Grey utilities such as `text-gray-*` and `text-muted-foreground` disappear on this background.

```tsx
// Bad: grey on black
<p className="text-gray-600">demo@example.com</p>

// Good: white on black
<p className="text-white">demo@example.com</p>
```

# Panels on black

Cards and error panels use a black fill, a visible outline, and white text. Do not use a white card or a light red, orange, or cream fill.

```tsx
// Bad: white card, and a light error fill
<div className="rounded border bg-white p-4">...</div>
<div className="rounded border border-orange-300 bg-orange-50 p-4 text-orange-800">
  Something went wrong
</div>

// Good: black fill, outline, white text
<div className="rounded border border-white bg-black p-4 text-white">
  Something went wrong
</div>
```

Buttons in those panels use the same treatment: an outline, black fill, and white text. Primary actions elsewhere still use `variant="brand"`.
