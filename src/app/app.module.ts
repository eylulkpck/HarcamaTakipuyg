import { NgModule } from '@angular/core';
import { BrowserModule }   from '@angular/platform-browser';
import { FormsModule }     from '@angular/forms';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
 
import { AppComponent }  from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { HomePage }      from './home/home.page';
 
@NgModule({
  declarations: [AppComponent, HomePage],
  imports: [
    BrowserModule,
    FormsModule,           // ngModel için gerekli
    IonicModule.forRoot(),
    AppRoutingModule,
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
 