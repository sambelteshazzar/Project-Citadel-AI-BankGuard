
import { Transaction } from '../types';

/**
 * Service to handle integration with External Intelligence APIs (Simulated)
 * - IP Geolocation (e.g., MaxMind, ipstack)
 * - Fraud Detection (e.g., Emailage, Sift)
 * - Device Fingerprinting
 */
export class IntelligenceService {
  
  // Simulate an async API call to a Fraud Provider
  static async enrichTransaction(tx: Transaction): Promise<Transaction> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock Intelligence Logic based on the 'Risk Score' already in the mock data
        
        let enrichment: Transaction['enrichment'] = {};

        if (tx.riskScore > 80) {
          // High Risk Profile
          enrichment = {
            isp: 'Digital Ocean (Hosting Provider)', // Suspicious for a residential user
            isProxy: true,
            isTor: Math.random() > 0.7,
            geoCoordinates: { lat: 6.5244, lng: 3.3792 }, // Lagos (matches mock data)
            emailReputation: 'DISPOSABLE',
            deviceId: 'unknown-device-hash-8821'
          };
        } else if (tx.riskScore > 40) {
          // Medium Risk
          enrichment = {
            isp: 'Vodafone UK',
            isProxy: true, // Maybe a VPN
            isTor: false,
            geoCoordinates: { lat: 51.5074, lng: -0.1278 }, // London
            emailReputation: 'SUSPICIOUS',
            deviceId: 'iphone-13-mismatch'
          };
        } else {
          // Low Risk / Verified
          enrichment = {
            isp: 'Comcast Cable',
            isProxy: false,
            isTor: false,
            geoCoordinates: { lat: 40.7128, lng: -74.0060 }, // NY
            emailReputation: 'TRUSTED',
            deviceId: 'verified-macbook-pro'
          };
        }

        resolve({ ...tx, enrichment });
      }, 1500); // Simulate network latency for the external API call
    });
  }
}
