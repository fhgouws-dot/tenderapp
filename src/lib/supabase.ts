import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase;
let isSupabaseConfigured = false;

if (!supabaseUrl || !supabaseAnonKey || 
    supabaseUrl === 'your_supabase_project_url' || 
    supabaseAnonKey === 'your_supabase_anon_key') {
  console.warn('Supabase environment variables not configured. Please set up your Supabase connection.');
  // Create a mock client that returns rejected promises
  supabase = {
    from: () => ({
      select: () => Promise.reject(new Error('Supabase not configured')),
      insert: () => Promise.reject(new Error('Supabase not configured')),
      update: () => Promise.reject(new Error('Supabase not configured')),
      delete: () => Promise.reject(new Error('Supabase not configured'))
    })
  };
  isSupabaseConfigured = false;
} else {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false
      },
      db: {
        schema: 'public'
      }
    });
    isSupabaseConfigured = true;
    console.log('Supabase client initialized successfully');
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    supabase = {
      from: () => ({
        select: () => Promise.reject(new Error('Supabase initialization failed')),
        insert: () => Promise.reject(new Error('Supabase initialization failed')),
        update: () => Promise.reject(new Error('Supabase initialization failed')),
        delete: () => Promise.reject(new Error('Supabase initialization failed'))
      })
    };
    isSupabaseConfigured = false;
  }
}


export { supabase, isSupabaseConfigured }