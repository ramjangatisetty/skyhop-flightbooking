# SkyHop Design System

## Inspired by American Airlines, Delta, and United Airlines

SkyHop's design follows the professional, clean aesthetic of major US airline websites with a focus on usability, trust, and conversion.

## Key Design Elements

### 1. Clean Navigation
- **Minimal branding** in top-left corner
- **Horizontal menu** with clear categories
- **Small CTA buttons** in top-right
- **White background** with subtle border
- **Sticky positioning** for easy access

### 2. Hero with Integrated Booking
- **Dark background** (slate/blue gradient) for sophistication
- **Centered headline** asking destination question
- **White booking widget** prominently displayed
- **Tab-based trip selection** (roundtrip/one-way)
- **Icon-prefixed inputs** for visual clarity
- **Single prominent CTA** button

### 3. Trust & Features Section
- **Light background** (slate-50) for separation
- **4-column grid** with icon cards
- **Blue icon containers** matching brand
- **Short, benefit-focused** copy
- **Hover effects** for interactivity

### 4. Destination Showcase
- **Image-based cards** with gradient overlays
- **City/country labels** in white
- **Call-to-action** on each card
- **3-column grid** on desktop

### 5. Professional Footer
- **Dark background** (slate-900)
- **4-column layout** with categorized links
- **Company information** and legal links
- **Copyright notice** in smaller text

## Color Strategy

### Primary: Blue 600 (#2563EB)
Used for:
- Primary buttons
- Active states
- Links on hover
- Icon containers (light version)

### Neutral: Slate Scale
- **Slate 900:** Footer, dark hero backgrounds
- **Slate 700:** Body text, navigation links
- **Slate 600:** Labels, secondary text
- **Slate 400:** Icons, placeholder text
- **Slate 200:** Borders, dividers
- **Slate 50:** Section backgrounds
- **White:** Main background, cards

### Why This Palette Works
- **Professional:** Blue is trusted in travel/finance
- **Clean:** Minimal color distractions
- **Accessible:** High contrast ratios
- **Familiar:** Matches user expectations

## Typography

### Inter Font Family
- **Clean and modern** sans-serif
- **Excellent readability** at all sizes
- **Professional appearance**

### Hierarchy
```
Hero: text-6xl font-bold (60px)
H2: text-3xl font-bold (30px)
H3: text-2xl font-bold (24px)
H4: text-lg font-semibold (18px)
Body: text-base (16px)
Small: text-sm (14px)
Labels: text-xs uppercase (12px)
```

## Layout Principles

### Container
- **Max width:** 1280px (max-w-7xl)
- **Responsive padding:** px-4 sm:px-6 lg:px-8
- **Centered:** mx-auto

### Grid Systems
- **Features:** 1→2→4 columns (mobile→tablet→desktop)
- **Destinations:** 1→2→3 columns
- **Form fields:** 1→2→4 columns

### Spacing
- **Section padding:** py-16 (64px)
- **Between cards:** gap-6 to gap-8
- **Form spacing:** gap-4 (16px)
- **Consistent:** Using 8px base unit

## Component Patterns

### Form Inputs (48px height)
```
- Icon on left (absolute positioning)
- Placeholder text or label above
- Border: slate-300
- Focus: blue-500 border + ring
- Padding left: 40px (for icon)
```

### Buttons
```
Primary: bg-blue-600 hover:bg-blue-700
Ghost: hover:bg-slate-100
Sizes: sm (32px), default (40px), lg (48px)
```

### Cards
```
Background: white
Shadow: md → lg on hover
Border: none (shadow provides depth)
Padding: p-6
Rounded: rounded-lg
```

## Comparison to Major Airlines

### American Airlines
- ✓ Clean white navigation
- ✓ Dark hero with white widget
- ✓ Tab-based booking selector
- ✓ Feature grid below fold

### Delta
- ✓ Minimalist header
- ✓ Prominent booking widget
- ✓ Professional blue color
- ✓ Icon-based features

### United
- ✓ Simple navigation
- ✓ Hero with integrated search
- ✓ Trust indicators
- ✓ Destination cards

## Professional Elements

### What Makes It Look Official

1. **Restrained Color Use**
   - Primarily neutral grays
   - Blue only for actions
   - No rainbow gradients

2. **Clear Hierarchy**
   - Size indicates importance
   - Consistent spacing
   - Logical grouping

3. **Professional Imagery**
   - Gradient overlays (placeholder for photos)
   - Consistent aspect ratios
   - City/destination focus

4. **Trust Signals**
   - Security icon and copy
   - Support availability (24/7)
   - Professional language

5. **Functional Design**
   - Everything has purpose
   - No decorative elements
   - Focus on conversion

## Mobile Responsiveness

### Breakpoints
- **Mobile:** < 768px (1 column)
- **Tablet:** 768px - 1024px (2 columns)
- **Desktop:** > 1024px (3-4 columns)

### Mobile Optimizations
- Stacked form fields
- Full-width buttons
- Larger touch targets (48px)
- Readable font sizes (16px minimum)

## Accessibility

### WCAG AA Compliance
- Text contrast ratios meet standards
- Interactive elements are keyboard accessible
- Focus indicators are visible
- Touch targets are adequate (44px+)

### Semantic HTML
- Proper heading order
- Form labels linked to inputs
- Buttons for actions
- Links for navigation

## Implementation Best Practices

### Performance
- Using Tailwind utilities (minimal CSS)
- No image dependencies (yet)
- SVG patterns for backgrounds
- Optimized component structure

### Maintainability
- Consistent naming
- Reusable patterns
- Clear component boundaries
- Self-documenting code

## Key Differences from Previous Design

### Before (Gradient Style)
- Heavy cyan/blue/indigo gradients
- Glow effects and blur
- Colorful, energetic
- Modern but less corporate

### After (Airline Style)
- Clean blue and gray palette
- Subtle shadows only
- Professional, trustworthy
- Corporate and familiar

## Brand Guidelines

### When to Use Blue
- Primary action buttons
- Link hover states
- Active tab indicators
- Icon containers (light blue)

### When to Use Gray
- Navigation text
- Body copy
- Borders and dividers
- Backgrounds

### When to Use White
- Main background
- Card backgrounds
- Text on dark backgrounds
- Button text

## Future Enhancements

1. **Add Real Imagery**
   - Professional destination photos
   - Aircraft images
   - Lifestyle photography

2. **Loading States**
   - Skeleton screens
   - Progress indicators
   - Spinners

3. **Error States**
   - Form validation
   - Error messages
   - Recovery options

4. **Micro-interactions**
   - Button press states
   - Card hover animations
   - Smooth transitions

5. **Advanced Features**
   - Airport autocomplete
   - Calendar date picker
   - Price alerts
   - Saved searches
