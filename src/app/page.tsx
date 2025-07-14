
'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GalleryHorizontal, PlusCircle, Settings, ShieldCheck, ShieldAlert } from "lucide-react";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const CONTENT_MODE_KEY = 'content_mode';

export default function DashboardPage() {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const mode = localStorage.getItem(CONTENT_MODE_KEY);
    if (!mode) {
      setShowModal(true);
    }
  }, []);

  const handleModeSelect = (mode: 'sfw' | 'nsfw') => {
    localStorage.setItem(CONTENT_MODE_KEY, mode);
    setShowModal(false);
  };

  return (
    <main className="bg-background text-foreground min-h-screen flex items-center justify-center p-4 font-body">
      <AlertDialog open={showModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-primary" />
              ¡Bienvenido a Character Engine!
            </AlertDialogTitle>
            <AlertDialogDescription className="pt-4">
              Esta aplicación permite la creación de personajes y puede generar contenido que no es apto para todo público (NSFW).
              <br /><br />
              Por favor, elige tu modo de experiencia. Esta preferencia se guardará en tu navegador.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2">
            <Button onClick={() => handleModeSelect('nsfw')} variant="destructive">
              <ShieldAlert className="mr-2 h-4 w-4" />
              Modo Sin Filtro (NSFW)
            </Button>
            <Button onClick={() => handleModeSelect('sfw')}>
              <ShieldCheck className="mr-2 h-4 w-4" />
              Modo Seguro (SFW)
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="container mx-auto max-w-4xl text-center">
        <h1 className="text-3xl uppercase mb-2">Character Engine</h1>
        <p className="text-muted-foreground mb-8">
          Tu suite creativa para diseño de personajes y narración.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/creator">
            <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
              <CardHeader>
                <PlusCircle className="h-10 w-10 mx-auto mb-4 text-primary" />
                <CardTitle>Crear Personaje</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Diseña un nuevo personaje desde cero con una amplia gama de opciones y paquetes de datos personalizados.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/gallery">
            <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
              <CardHeader>
                <GalleryHorizontal className="h-10 w-10 mx-auto mb-4 text-primary" />
                <CardTitle>Galería de Personajes</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Visualiza, gestiona y genera historias para tus personajes guardados.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>

          <Link href="/settings">
            <Card className="hover:border-primary hover:bg-primary/5 transition-all h-full">
              <CardHeader>
                <Settings className="h-10 w-10 mx-auto mb-4 text-primary" />
                <CardTitle>Configuración</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Gestiona paquetes de datos para ampliar las opciones de creación de personajes.
                </CardDescription>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </main>
  );
}
