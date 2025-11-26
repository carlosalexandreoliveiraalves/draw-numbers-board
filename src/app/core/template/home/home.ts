import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SideNav } from "../side-nav/side-nav";

@Component({
  selector: 'app-home',
  imports: [RouterOutlet, SideNav],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

}
