import { Contact } from './contact-extractor';
import * as XLSX from 'xlsx';

export interface ExportData {
  company: any;
  contacts: Contact[];
}

export class SpreadsheetExporter {
  static generateCSV(data: ExportData[]): string {
    const headers = [
      'Company Name',
      'Company Number',
      'Company Status',
      'Company Type',
      'Industry',
      'Website',
      'Location',
      'Address',
      'Incorporated Date',
      'Contact Name',
      'Contact Title',
      'Contact Email',
      'Email Confidence',
      'Contact Source',
      'Phone',
      'LinkedIn',
      'Data Quality Score',
      'Last Updated'
    ];

    const rows: string[][] = [headers];

    for (const item of data) {
      const { company, contacts } = item;
      
      if (contacts.length === 0) {
        // Add company without contacts
        rows.push([
          company.company_name || '',
          company.company_number || '',
          company.company_status || '',
          company.company_type || '',
          company.industry || '',
          company.website || '',
          company.location || '',
          this.formatAddress(company.registered_office_address),
          company.date_of_creation || company.incorporated_on || '',
          '',
          '',
          '',
          '',
          '',
          company.phone || '',
          '',
          company.dataQuality?.score?.toString() || company.confidence?.toString() || '',
          company.lastUpdated || company.last_updated || new Date().toISOString()
        ]);
      } else {
        // Add a row for each contact
        for (const contact of contacts) {
          rows.push([
            company.company_name || '',
            company.company_number || '',
            company.company_status || '',
            company.company_type || '',
            company.industry || '',
            company.website || '',
            company.location || '',
            this.formatAddress(company.registered_office_address),
            company.date_of_creation || company.incorporated_on || '',
            contact.name,
            contact.title,
            contact.email,
            contact.emailConfidence.toFixed(2),
            contact.source,
            contact.phone || company.phone || '',
            contact.linkedin || '',
            company.dataQuality?.score?.toString() || company.confidence?.toString() || '',
            company.lastUpdated || company.last_updated || new Date().toISOString()
          ]);
        }
      }
    }

    // Convert to CSV format
    return rows.map(row => 
      row.map(cell => {
        // Escape quotes and wrap in quotes if contains comma or quote
        const escaped = cell.replace(/"/g, '""');
        return /[,"\n]/.test(cell) ? `"${escaped}"` : escaped;
      }).join(',')
    ).join('\n');
  }

  static generateExcelData(data: ExportData[]): any[][] {
    const headers = [
      'Company Name',
      'Company Number',
      'Company Status',
      'Company Type',
      'Industry',
      'Website',
      'Location',
      'Address Line 1',
      'Address Line 2',
      'City',
      'Postal Code',
      'Country',
      'Incorporated Date',
      'Contact Name',
      'Contact Title',
      'Contact Department',
      'Contact Seniority',
      'Contact Email',
      'Email Confidence',
      'Contact Source',
      'Contact LinkedIn',
      'Contact Verified',
      'Phone',
      'Company Size',
      'Revenue Range',
      'Data Quality Score',
      'Last Updated'
    ];

    const rows: any[][] = [headers];

    for (const item of data) {
      const { company, contacts } = item;
      const address = company.registered_office_address || {};
      
      if (contacts.length === 0) {
        rows.push([
          company.company_name || '',
          company.company_number || '',
          company.company_status || '',
          company.company_type || '',
          company.industry || '',
          company.website || '',
          company.location || '',
          address.address_line_1 || '',
          address.address_line_2 || '',
          address.locality || '',
          address.postal_code || '',
          address.country || 'United Kingdom',
          company.date_of_creation || company.incorporated_on || '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          company.phone || '',
          company.company_size || company.size || '',
          company.revenue_range || company.revenue || '',
          company.dataQuality?.score || company.confidence || '',
          company.lastUpdated || company.last_updated || new Date().toISOString()
        ]);
      }
      
      for (const contact of contacts) {
        rows.push([
          company.company_name || '',
          company.company_number || '',
          company.company_status || '',
          company.company_type || '',
          company.industry || '',
          company.website || '',
          company.location || '',
          address.address_line_1 || '',
          address.address_line_2 || '',
          address.locality || '',
          address.postal_code || '',
          address.country || 'United Kingdom',
          company.date_of_creation || company.incorporated_on || '',
          contact.name,
          contact.title,
          '',
          '',
          contact.email,
          contact.emailConfidence,
          contact.source,
          contact.linkedin || '',
          '',
          contact.phone || company.phone || '',
          company.company_size || company.size || '',
          company.revenue_range || company.revenue || '',
          company.dataQuality?.score || company.confidence || '',
          company.lastUpdated || company.last_updated || new Date().toISOString()
        ]);
      }
    }

    return rows;
  }

  static generateExcel(data: ExportData[]): Buffer {
    const workbook = XLSX.utils.book_new();
    
    // Main sheet with all data
    const mainData = this.generateExcelData(data);
    const mainSheet = XLSX.utils.aoa_to_sheet(mainData);
    
    // Auto-fit columns
    const colWidths = mainData[0].map((_, colIndex) => {
      const maxLength = Math.max(...mainData.map(row => String(row[colIndex] || '').length));
      return { wch: Math.min(maxLength + 2, 50) };
    });
    mainSheet['!cols'] = colWidths;
    
    XLSX.utils.book_append_sheet(workbook, mainSheet, 'Companies & Contacts');
    
    // Summary sheet
    const summaryData = this.generateSummaryData(data);
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
    
    // Statistics sheet
    const statsData = this.generateStatisticsData(data);
    const statsSheet = XLSX.utils.aoa_to_sheet(statsData);
    XLSX.utils.book_append_sheet(workbook, statsSheet, 'Statistics');
    
    return XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
  }

  private static generateSummaryData(data: ExportData[]): any[][] {
    const summary = [
      ['Export Summary'],
      [''],
      ['Total Companies', data.length],
      ['Companies with Contacts', data.filter(d => d.contacts.length > 0).length],
      ['Total Contacts', data.reduce((sum, d) => sum + d.contacts.length, 0)],
      ['Average Contacts per Company', (data.reduce((sum, d) => sum + d.contacts.length, 0) / data.length).toFixed(2)],
      [''],
      ['Export Date', new Date().toISOString()],
    ];
    
    return summary;
  }

  private static generateStatisticsData(data: ExportData[]): any[][] {
    // Group by industry
    const industryMap = new Map<string, number>();
    const statusMap = new Map<string, number>();
    const locationMap = new Map<string, number>();
    
    data.forEach(({ company }) => {
      const industry = company.industry || 'Unknown';
      const status = company.company_status || 'Unknown';
      const location = company.location || 'Unknown';
      
      industryMap.set(industry, (industryMap.get(industry) || 0) + 1);
      statusMap.set(status, (statusMap.get(status) || 0) + 1);
      locationMap.set(location, (locationMap.get(location) || 0) + 1);
    });
    
    const stats: any[][] = [
      ['Statistics'],
      [''],
      ['By Industry'],
      ['Industry', 'Count'],
    ];
    
    Array.from(industryMap.entries())
      .sort((a, b) => b[1] - a[1])
      .forEach(([industry, count]) => {
        stats.push([industry, count]);
      });
    
    stats.push(['']);
    stats.push(['By Status']);
    stats.push(['Status', 'Count']);
    
    Array.from(statusMap.entries())
      .sort((a, b) => b[1] - a[1])
      .forEach(([status, count]) => {
        stats.push([status, count]);
      });
    
    stats.push(['']);
    stats.push(['By Location']);
    stats.push(['Location', 'Count']);
    
    Array.from(locationMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20) // Top 20 locations
      .forEach(([location, count]) => {
        stats.push([location, count]);
      });
    
    return stats;
  }

  private static formatAddress(address: any): string {
    if (!address) return '';
    
    const parts = [
      address.address_line_1,
      address.address_line_2,
      address.locality,
      address.postal_code,
      address.country
    ].filter(Boolean);
    
    return parts.join(', ');
  }

  static downloadCSV(data: ExportData[], filename: string = 'companies_export.csv'): void {
    const csv = this.generateCSV(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  static generateJSONExport(data: ExportData[]): string {
    return JSON.stringify(data, null, 2);
  }
} 