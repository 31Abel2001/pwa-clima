import { Component, OnInit } from '@angular/core';
import { WeatherService } from './services/weather.service';
import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  doc,
  updateDoc,
  deleteDoc,
} from '@angular/fire/firestore';
import { last } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  nombre: string = '';
  apellido: string = '';
  edad: number = 0;
  registros: any[] = [];
  mensaje = '';
  registroEditando: string | null = null;

  weatherData: any;
  latitude: number | undefined;
  longitude: number | undefined;

  constructor(
    private weatherService: WeatherService,
    private firestore: Firestore,
  ) {}
  ngOnInit() {
    this.getLocation();
    this.cargarDatos();
  }
  getLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.latitude = position.coords.latitude;
          this.longitude = position.coords.longitude;

          console.log('Latitude:', this.latitude);
          console.log('Longitude:', this.longitude);

          this.weatherService
            .getWeather(this.latitude, this.longitude)
            .subscribe((data: any) => {
              console.log(data);
              this.weatherData = data.hourly;
            });
        },
        (error) => {
          console.log('El usuario no acepto el permiso de ubicación');
          this.weatherData = null;
        },
      );
    } else {
      console.log('navegador sin soporte ');
    }
  }
  async guardarDatos() {
    const ref = collection(this.firestore, 'test');

    try {
      if (this.registroEditando) {
        const docRef = doc(this.firestore, 'test', this.registroEditando);
        await updateDoc(docRef, {
          first_name: this.nombre,
          last_name: this.apellido,
          age: this.edad,
        });

        this.registroEditando = null;
      } else {
        await addDoc(ref, {
          first_name: this.nombre,
          last_name: this.apellido,
          age: this.edad,
        });
      }

      this.mensaje = 'Registro guardado correctamente';

      this.nombre = '';
      this.apellido = '';
      this.edad = 0;

      setTimeout(() => {
        this.mensaje = '';
      }, 3000);
    } catch (error) {
      console.error('Error Firebase:', error);
    }
  }

  cargarDatos() {
    const ref = collection(this.firestore, 'test');

    collectionData(ref, { idField: 'id' }).subscribe((data) => {
      this.registros = data;
    });
  }

  async eliminarRegistro(id: string) {
    const docRef = doc(this.firestore, 'test', id);
    await deleteDoc(docRef);
  }

  editarRegistro(registro: any) {
    this.nombre = registro.first_name;
    this.apellido = registro.last_name;
    this.edad = registro.age;

    this.registroEditando = registro.id;
  }

  getColor(temp: number): string {
    if (temp >= 25) return '#ff7b7b';
    if (temp >= 15) return '#ffa94d';
    return '#339af0';
  }

  getWeatherIcon(code: number): string {
    if (code === 0) return '☀️';
    if (code <= 3) return '⛅';
    if (code >= 45 && code <= 48) return '🌫️';
    if (code >= 51 && code <= 67) return '🌧️';
    if (code >= 71 && code <= 77) return '❄️';
    if (code >= 80) return '⛈️';

    return '🌡️';
  }

  title = 'AbelMuniz';
}
