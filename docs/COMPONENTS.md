# Component Library Documentation

This document provides comprehensive documentation for all UI components in the Character Engine application.

## Table of Contents

- [Base UI Components](#base-ui-components)
- [Form Components](#form-components)
- [Layout Components](#layout-components)
- [Feedback Components](#feedback-components)
- [Navigation Components](#navigation-components)
- [Specialized Components](#specialized-components)
- [Usage Guidelines](#usage-guidelines)

## Base UI Components

### Button

A versatile button component with multiple variants and sizes.

**Import:**
```typescript
import { Button } from '@/components/ui/button';
```

**Props:**
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  asChild?: boolean;
}
```

**Examples:**
```tsx
// Basic button
<Button>Click me</Button>

// Variant examples
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost">Ghost Button</Button>

// Size examples
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon">
  <Icon className="h-4 w-4" />
</Button>

// As child (renders as different element)
<Button asChild>
  <Link href="/profile">Go to Profile</Link>
</Button>
```

### Input

A styled input component for forms.

**Import:**
```typescript
import { Input } from '@/components/ui/input';
```

**Props:**
```typescript
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  // Inherits all standard HTML input props
}
```

**Examples:**
```tsx
// Basic input
<Input placeholder="Enter your name" />

// With type
<Input type="email" placeholder="Enter your email" />

// Controlled input
<Input value={value} onChange={(e) => setValue(e.target.value)} />

// With form integration
<Input {...register("username")} />
```

### Label

Accessible label component for form inputs.

**Import:**
```typescript
import { Label } from '@/components/ui/label';
```

**Examples:**
```tsx
<Label htmlFor="email">Email Address</Label>
<Input id="email" type="email" />

// Inline usage
<div className="flex items-center space-x-2">
  <Checkbox id="terms" />
  <Label htmlFor="terms">Accept terms and conditions</Label>
</div>
```

### Textarea

Multi-line text input component.

**Import:**
```typescript
import { Textarea } from '@/components/ui/textarea';
```

**Examples:**
```tsx
<Textarea placeholder="Enter your message..." />

// With rows
<Textarea rows={5} placeholder="Longer content..." />

// Controlled
<Textarea value={content} onChange={(e) => setContent(e.target.value)} />
```

## Form Components

### Checkbox

Styled checkbox component with label support.

**Import:**
```typescript
import { Checkbox } from '@/components/ui/checkbox';
```

**Examples:**
```tsx
// Basic checkbox
<Checkbox />

// With label
<div className="flex items-center space-x-2">
  <Checkbox id="notifications" />
  <Label htmlFor="notifications">Enable notifications</Label>
</div>

// Controlled
<Checkbox 
  checked={isChecked} 
  onCheckedChange={setIsChecked} 
/>
```

### Radio Group

Radio button group component.

**Import:**
```typescript
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
```

**Examples:**
```tsx
<RadioGroup value={value} onValueChange={setValue}>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="option1" id="option1" />
    <Label htmlFor="option1">Option 1</Label>
  </div>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="option2" id="option2" />
    <Label htmlFor="option2">Option 2</Label>
  </div>
</RadioGroup>
```

### Select

Dropdown select component with search and multi-select capabilities.

**Import:**
```typescript
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
```

**Examples:**
```tsx
// Basic select
<Select>
  <SelectTrigger>
    <SelectValue placeholder="Select an option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
    <SelectItem value="option3">Option 3</SelectItem>
  </SelectContent>
</Select>

// Controlled select
<Select value={selectedValue} onValueChange={setSelectedValue}>
  <SelectTrigger>
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    {options.map((option) => (
      <SelectItem key={option.value} value={option.value}>
        {option.label}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

### Slider

Range slider component for numeric input.

**Import:**
```typescript
import { Slider } from '@/components/ui/slider';
```

**Props:**
```typescript
interface SliderProps {
  value?: number[];
  onValueChange?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}
```

**Examples:**
```tsx
// Basic slider
<Slider 
  value={[value]} 
  onValueChange={(values) => setValue(values[0])}
  min={0}
  max={100}
  step={1}
/>

// Range slider
<Slider 
  value={range} 
  onValueChange={setRange}
  min={0}
  max={100}
  step={5}
/>
```

### Switch

Toggle switch component.

**Import:**
```typescript
import { Switch } from '@/components/ui/switch';
```

**Examples:**
```tsx
// Basic switch
<Switch />

// With label
<div className="flex items-center space-x-2">
  <Switch id="airplane-mode" />
  <Label htmlFor="airplane-mode">Airplane mode</Label>
</div>

// Controlled
<Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
```

## Layout Components

### Card

Container component for grouping related content.

**Import:**
```typescript
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
```

**Examples:**
```tsx
<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description goes here</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Card content</p>
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>

// Simple card
<Card>
  <CardContent className="p-6">
    <p>Simple card content</p>
  </CardContent>
</Card>
```

### Separator

Visual divider component.

**Import:**
```typescript
import { Separator } from '@/components/ui/separator';
```

**Examples:**
```tsx
// Horizontal separator
<div>
  <p>Content above</p>
  <Separator />
  <p>Content below</p>
</div>

// Vertical separator
<div className="flex h-5 items-center space-x-4">
  <div>Item 1</div>
  <Separator orientation="vertical" />
  <div>Item 2</div>
</div>
```

### Tabs

Tab navigation component.

**Import:**
```typescript
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
```

**Examples:**
```tsx
<Tabs defaultValue="tab1">
  <TabsList>
    <TabsTrigger value="tab1">Tab 1</TabsTrigger>
    <TabsTrigger value="tab2">Tab 2</TabsTrigger>
    <TabsTrigger value="tab3">Tab 3</TabsTrigger>
  </TabsList>
  <TabsContent value="tab1">
    <p>Content for tab 1</p>
  </TabsContent>
  <TabsContent value="tab2">
    <p>Content for tab 2</p>
  </TabsContent>
  <TabsContent value="tab3">
    <p>Content for tab 3</p>
  </TabsContent>
</Tabs>
```

### Accordion

Collapsible content sections.

**Import:**
```typescript
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
```

**Examples:**
```tsx
<Accordion type="single" collapsible>
  <AccordionItem value="item-1">
    <AccordionTrigger>Section 1</AccordionTrigger>
    <AccordionContent>
      Content for section 1
    </AccordionContent>
  </AccordionItem>
  <AccordionItem value="item-2">
    <AccordionTrigger>Section 2</AccordionTrigger>
    <AccordionContent>
      Content for section 2
    </AccordionContent>
  </AccordionItem>
</Accordion>

// Multiple sections open
<Accordion type="multiple">
  {/* ... accordion items */}
</Accordion>
```

### Carousel

Image/content carousel component.

**Import:**
```typescript
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
```

**Examples:**
```tsx
<Carousel>
  <CarouselContent>
    <CarouselItem>
      <div className="p-1">
        <Card>
          <CardContent className="flex aspect-square items-center justify-center p-6">
            <span className="text-4xl font-semibold">1</span>
          </CardContent>
        </Card>
      </div>
    </CarouselItem>
    <CarouselItem>
      <div className="p-1">
        <Card>
          <CardContent className="flex aspect-square items-center justify-center p-6">
            <span className="text-4xl font-semibold">2</span>
          </CardContent>
        </Card>
      </div>
    </CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

## Feedback Components

### Alert

Alert message component for important information.

**Import:**
```typescript
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
```

**Examples:**
```tsx
// Basic alert
<Alert>
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>Heads up!</AlertTitle>
  <AlertDescription>
    You can add components to your app using the cli.
  </AlertDescription>
</Alert>

// Destructive alert
<Alert variant="destructive">
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>
    Your session has expired. Please log in again.
  </AlertDescription>
</Alert>
```

### Toast

Temporary notification messages.

**Import:**
```typescript
import { useToast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';
```

**Examples:**
```tsx
function MyComponent() {
  const { toast } = useToast();

  return (
    <Button
      onClick={() => {
        toast({
          title: "Scheduled: Catch up",
          description: "Friday, February 10, 2023 at 5:57 PM",
        });
      }}
    >
      Add to calendar
    </Button>
  );
}

// Add Toaster to your app
function App() {
  return (
    <div>
      {/* Your app content */}
      <Toaster />
    </div>
  );
}

// Different toast variants
toast({
  variant: "destructive",
  title: "Uh oh! Something went wrong.",
  description: "There was a problem with your request.",
});
```

### Progress

Progress indicator component.

**Import:**
```typescript
import { Progress } from '@/components/ui/progress';
```

**Examples:**
```tsx
// Basic progress
<Progress value={33} />

// With custom styling
<Progress value={progress} className="w-[60%]" />

// Indeterminate progress
<Progress />
```

### Skeleton

Loading placeholder component.

**Import:**
```typescript
import { Skeleton } from '@/components/ui/skeleton';
```

**Examples:**
```tsx
// Basic skeleton
<Skeleton className="h-4 w-[250px]" />

// Card skeleton
<div className="flex items-center space-x-4">
  <Skeleton className="h-12 w-12 rounded-full" />
  <div className="space-y-2">
    <Skeleton className="h-4 w-[250px]" />
    <Skeleton className="h-4 w-[200px]" />
  </div>
</div>
```

## Navigation Components

### Dropdown Menu

Context menu and dropdown component.

**Import:**
```typescript
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
```

**Examples:**
```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">Open</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>My Account</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuItem>Billing</DropdownMenuItem>
    <DropdownMenuItem>Team</DropdownMenuItem>
    <DropdownMenuItem>Subscription</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### Popover

Floating content container.

**Import:**
```typescript
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
```

**Examples:**
```tsx
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Open popover</Button>
  </PopoverTrigger>
  <PopoverContent className="w-80">
    <div className="grid gap-4">
      <div className="space-y-2">
        <h4 className="font-medium leading-none">Dimensions</h4>
        <p className="text-sm text-muted-foreground">
          Set the dimensions for the layer.
        </p>
      </div>
      <div className="grid gap-2">
        <div className="grid grid-cols-3 items-center gap-4">
          <Label htmlFor="width">Width</Label>
          <Input id="width" defaultValue="100%" className="col-span-2 h-8" />
        </div>
      </div>
    </div>
  </PopoverContent>
</Popover>
```

### Tooltip

Hover information component.

**Import:**
```typescript
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
```

**Examples:**
```tsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="outline">Hover</Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>Add to library</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

## Specialized Components

### Avatar

User avatar component with fallback support.

**Import:**
```typescript
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
```

**Examples:**
```tsx
// With image
<Avatar>
  <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
  <AvatarFallback>CN</AvatarFallback>
</Avatar>

// Fallback only
<Avatar>
  <AvatarFallback>JD</AvatarFallback>
</Avatar>

// Different sizes
<Avatar className="h-8 w-8">
  <AvatarImage src="/avatar.jpg" />
  <AvatarFallback>U</AvatarFallback>
</Avatar>
```

### Badge

Small status or category indicator.

**Import:**
```typescript
import { Badge } from '@/components/ui/badge';
```

**Props:**
```typescript
interface BadgeProps {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
}
```

**Examples:**
```tsx
// Default badge
<Badge>Badge</Badge>

// Variants
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="outline">Outline</Badge>

// With icon
<Badge>
  <Star className="w-3 h-3 mr-1" />
  Featured
</Badge>
```

### Social Icons

Pre-built social media icons component.

**Import:**
```typescript
import { SocialIcons } from '@/components/ui/social-icons';
```

**Examples:**
```tsx
// Display social icons
<SocialIcons 
  links={{
    twitter: "https://twitter.com/username",
    github: "https://github.com/username",
    linkedin: "https://linkedin.com/in/username"
  }}
/>

// Custom styling
<SocialIcons 
  links={{ twitter: "https://twitter.com/username" }}
  className="space-x-4"
  iconSize="w-6 h-6"
/>
```

## Usage Guidelines

### Styling

All components use Tailwind CSS for styling and follow a consistent design system:

- **Colors**: Primary, secondary, destructive, muted
- **Spacing**: Consistent padding and margins using Tailwind scale
- **Typography**: Font sizes and weights follow design system
- **Borders**: Consistent border radius and colors

### Accessibility

Components are built with accessibility in mind:

- **Keyboard Navigation**: All interactive components support keyboard navigation
- **Screen Readers**: Proper ARIA labels and roles
- **Focus Management**: Visible focus indicators
- **Color Contrast**: WCAG compliant color combinations

### Customization

Components can be customized using:

```tsx
// CSS classes
<Button className="bg-blue-500 hover:bg-blue-600">Custom Button</Button>

// CSS variables (in your CSS file)
:root {
  --primary: 220 14% 12%;
  --primary-foreground: 210 40% 98%;
}

// Component variants
<Button variant="outline" size="lg">Large Outline Button</Button>
```

### Form Integration

Components work seamlessly with form libraries:

```tsx
// React Hook Form
import { useForm } from 'react-hook-form';

function MyForm() {
  const { register, handleSubmit } = useForm();

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input {...register("username")} placeholder="Username" />
      <Textarea {...register("description")} placeholder="Description" />
      <Button type="submit">Submit</Button>
    </form>
  );
}
```

### Theming

Components support light and dark themes:

```tsx
// Theme provider (usually in your app root)
<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
  <App />
</ThemeProvider>

// Theme toggle
<Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
  Toggle theme
</Button>
```

This component library provides a comprehensive set of UI components that are accessible, customizable, and follow modern design patterns. For additional examples and advanced usage patterns, see the [Examples Documentation](./EXAMPLES.md).