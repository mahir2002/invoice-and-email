"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Home, Shield, AlertTriangle, Users, Clock, Globe, Mail } from "lucide-react";
import { useRoleAccess } from "@/hooks/useRoleAccess";

interface SecurityEvent {
  id: string;
  type: 'blocked_registration' | 'rate_limit' | 'suspicious_device' | 'disposable_email';
  email: string;
  ip: string;
  timestamp: Date;
  reason: string;
  severity: 'low' | 'medium' | 'high';
}

export default function AdminSecurityPage() {
  const router = useRouter();
  const { isLoading, user, hasAccess } = useRoleAccess(["admin"]);
  const [securityEvents] = useState<SecurityEvent[]>([
    {
      id: '1',
      type: 'blocked_registration',
      email: 'test@tempmail.org',
      ip: '192.168.1.100',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      reason: 'Disposable email domain detected',
      severity: 'medium'
    },
    {
      id: '2',
      type: 'rate_limit',
      email: 'abuse@example.com',
      ip: '192.168.1.101',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      reason: 'Too many registration attempts from this IP',
      severity: 'high'
    },
    {
      id: '3',
      type: 'suspicious_device',
      email: 'fake@gmail.com',
      ip: '192.168.1.102',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
      reason: 'Device fingerprint matches existing free account',
      severity: 'high'
    },
    {
      id: '4',
      type: 'disposable_email',
      email: 'temp@10minutemail.com',
      ip: '192.168.1.103',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
      reason: 'Disposable email service detected',
      severity: 'medium'
    }
  ]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!hasAccess || !user) {
    return null; // Will redirect to unauthorized page via the hook
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'blocked_registration': return <Shield className="h-4 w-4" />;
      case 'rate_limit': return <Clock className="h-4 w-4" />;
      case 'suspicious_device': return <Users className="h-4 w-4" />;
      case 'disposable_email': return <Mail className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const highSeverityCount = securityEvents.filter(e => e.severity === 'high').length;
  const last24Hours = securityEvents.filter(e => 
    e.timestamp > new Date(Date.now() - 24 * 60 * 60 * 1000)
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">HQ</span>
                </div>
                <h1 className="ml-3 text-xl font-semibold text-gray-900">Admin Security</h1>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="flex items-center space-x-2">
                  <Home className="h-4 w-4" />
                  <span>Dashboard</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Security Overview */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Security Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Events</p>
                    <p className="text-2xl font-bold text-gray-900">{securityEvents.length}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">High Severity</p>
                    <p className="text-2xl font-bold text-red-600">{highSeverityCount}</p>
                  </div>
                  <Shield className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Last 24h</p>
                    <p className="text-2xl font-bold text-blue-600">{last24Hours}</p>
                  </div>
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Blocked IPs</p>
                    <p className="text-2xl font-bold text-purple-600">3</p>
                  </div>
                  <Globe className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Security Events Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Security Events</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {securityEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getEventIcon(event.type)}
                        <span className="capitalize font-medium">
                          {event.type.replace('_', ' ')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{event.email}</TableCell>
                    <TableCell className="font-mono text-sm">{event.ip}</TableCell>
                    <TableCell className="max-w-xs truncate">{event.reason}</TableCell>
                    <TableCell>
                      <Badge className={getSeverityColor(event.severity)}>
                        {event.severity.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {event.timestamp.toLocaleDateString()}{' '}
                      {event.timestamp.toLocaleTimeString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Anti-Abuse Measures */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Active Anti-Abuse Measures</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Registration Protection</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span>Email verification required for free accounts</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span>Rate limiting: 3 attempts per IP per hour</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span>Device fingerprinting enabled</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span>Disposable email detection</span>
                    </li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Account Security</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span>Multiple account detection</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span>IP-based usage tracking</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span>Automatic blocking of suspicious patterns</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                      <span>Credit card verification (planned)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
} 