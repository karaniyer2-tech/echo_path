
export interface GeoCoords {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export class LocationService {
  /**
   * Gets the current position with improved accuracy by attempting multiple fixes 
   * or waiting for the sensor to stabilize.
   */
  public static async getCurrentPosition(): Promise<GeoCoords> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      // We use watchPosition briefly to wait for a "fresh" and accurate fix
      let watchId: number;
      let bestResult: GeoCoords | null = null;
      
      const timeoutId = setTimeout(() => {
        if (bestResult) {
          navigator.geolocation.clearWatch(watchId);
          resolve(bestResult);
        } else {
          navigator.geolocation.clearWatch(watchId);
          reject(new Error("Location request timed out"));
        }
      }, 7000); // Wait up to 7 seconds for the best possible fix

      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const current: GeoCoords = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy
          };

          // If accuracy is good enough (under 20m), resolve immediately
          if (current.accuracy < 20) {
            clearTimeout(timeoutId);
            navigator.geolocation.clearWatch(watchId);
            resolve(current);
          } else {
            // Otherwise, keep track of the best one we've seen so far
            if (!bestResult || current.accuracy < bestResult.accuracy) {
              bestResult = current;
            }
          }
        },
        (err) => {
          clearTimeout(timeoutId);
          navigator.geolocation.clearWatch(watchId);
          reject(err);
        },
        { 
          enableHighAccuracy: true, 
          timeout: 6000, 
          maximumAge: 0 
        }
      );
    });
  }

  public static getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // in metres
  }
}
