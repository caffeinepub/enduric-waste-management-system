import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Download, Printer, QrCode } from 'lucide-react';
import { useGetHousehold } from '../../hooks/useHouseholds';
import { renderQRToCanvas, downloadQRCode } from '../../utils/qrCode';
import { printQRCode } from '../../utils/printQr';

export default function HouseholdDetailPage() {
  const { householdId } = useParams({ from: '/admin/households/$householdId' });
  const { data: household, isLoading, isError } = useGetHousehold(householdId);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrGenerated, setQrGenerated] = useState(false);

  useEffect(() => {
    if (household && canvasRef.current && !qrGenerated) {
      renderQRToCanvas(canvasRef.current, household.householdId, { size: 256, margin: 4 });
      setQrGenerated(true);
    }
  }, [household, qrGenerated]);

  const handleDownload = () => {
    if (canvasRef.current && household) {
      downloadQRCode(canvasRef.current, `QR-${household.householdId}.png`);
    }
  };

  const handlePrint = () => {
    if (canvasRef.current && household) {
      const dataUrl = canvasRef.current.toDataURL('image/png');
      printQRCode(dataUrl, 'Household QR Code', household.householdId);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/admin/households">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Households
            </Button>
          </Link>
        </div>
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">Loading household details...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !household) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/admin/households">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Households
            </Button>
          </Link>
        </div>
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <div className="text-6xl">🔍</div>
              <h2 className="text-2xl font-bold">Household Not Found</h2>
              <p className="text-muted-foreground">
                The household with ID "{householdId}" could not be found.
              </p>
              <Link to="/admin/households">
                <Button>Return to Households List</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/households">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Households
          </Button>
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Household Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Household ID</div>
                  <div className="text-lg font-semibold">{household.householdId}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Ward Number</div>
                  <div className="text-lg font-semibold">{household.wardNo}</div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Owner Name</div>
                  <div className="text-lg">{household.ownerName}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Mobile Number</div>
                  <div className="text-lg">{household.mobileNo}</div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground">Property Type</div>
                  <div className="text-lg">{household.propertyType}</div>
                </div>
                <div>
                  <div className="text-sm font-medium text-muted-foreground">User Category</div>
                  <div>
                    <Badge variant={household.userCategory === 'commercial' ? 'default' : 'secondary'}>
                      {household.userCategory === 'commercial' ? 'Commercial' : 'Residential'}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:w-96">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="w-5 h-5" />
                QR Code
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-white p-4 rounded-lg border-2 border-gray-200 flex items-center justify-center">
                <canvas ref={canvasRef} className="max-w-full h-auto" style={{ imageRendering: 'pixelated' }} />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Scan this QR code during waste collection to identify the household
              </p>
              <div className="flex gap-2">
                <Button onClick={handleDownload} variant="outline" className="flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button onClick={handlePrint} variant="outline" className="flex-1">
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
