"use client";

import { useState } from "react";
import { useEffect } from "react";
import * as client from "./client";

const [hello, setHello] = useState<{ message?: string }>({});
useEffect(() => {
  client.fetchHello().then(setHello);
}, []);