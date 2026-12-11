import { Button } from '@/studio/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/studio/components/ui/card';
import Link from '@/studio/lib/link';

export default function Page() {
    return (
        <div className="@container/main flex flex-col gap-4 md:gap-6">
            <div>
                <h1 className="text-2xl font-semibold">Panel</h1>
                <p className="text-muted-foreground">
                    Punto de partida limpio de Studio. Construye tu dominio sobre el shell, los patrones de datos y el sistema de apariencia incluidos.
                </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Clientes</CardTitle>
                        <CardDescription>Recurso funcional de ejemplo: tabla con búsqueda y paginación, formularios validados y detalle.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/dashboard/customers">Abrir clientes</Link>
                        </Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Apariencia</CardTitle>
                        <CardDescription>Presets, perfiles de diseño y Theme Studio sobre el mismo contrato visual en todos los stacks.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/dashboard/theme-studio">Abrir Theme Studio</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
