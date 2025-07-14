
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GalleryHorizontal, PlusCircle, Settings } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <main className="bg-background text-foreground min-h-screen flex items-center justify-center p-4 font-body">
      <div className="container mx-auto max-w-4xl text-center">
        <h1 className="text-3xl uppercase mb-2">Character Engine</h1>
        <p className="text-muted-foreground mb-8">
          Your creative suite for character design and storytelling.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/creator">
            <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
              <CardHeader>
                <PlusCircle className="h-10 w-10 mx-auto mb-4 text-primary" />
                <CardTitle>Create Character</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Design a new character from scratch using a wide range of options and custom data packs.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/gallery">
            <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
              <CardHeader>
                <GalleryHorizontal className="h-10 w-10 mx-auto mb-4 text-primary" />
                <CardTitle>Character Gallery</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  View, manage, and generate stories for your saved characters.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>

          <Link href="/settings">
            <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
              <CardHeader>
                <Settings className="h-10 w-10 mx-auto mb-4 text-primary" />
                <CardTitle>Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Manage data packs to extend character creation options.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </main>
  );
}
