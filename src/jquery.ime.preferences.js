( function ( $ ) {
	'use strict';

	var storageKey = 'jquery.ime.preferences';

	function filterValidItems( list, isValid ) {
		var i,
			result = [];

		if ( !Array.isArray( list ) ) {
			return result;
		}

		for ( i = 0; i < list.length && result.length < 5; i++ ) {
			if ( typeof list[ i ] === 'string' && isValid( list[ i ] ) &&
				result.indexOf( list[ i ] ) === -1 ) {
				result.push( list[ i ] );
			}
		}

		return result;
	}

	$.extend( $.ime.preferences, {
		registry: {
			isDirty: false,
			language: null,
			previousLanguages: [], // array of previous languages
			previousInputMethods: [], // array of previous inputmethods
			imes: {
				en: 'system'
			}
		},

		setLanguage: function ( language ) {
			// Do nothing if there's no actual change
			if ( language === this.registry.language ) {
				return;
			}

			this.registry.language = language;
			this.registry.isDirty = true;
			if ( !this.registry.previousLanguages ) {
				this.registry.previousLanguages = [];
			}

			// Add to the previous languages, but avoid duplicates.
			if ( this.registry.previousLanguages.indexOf( language ) === -1 ) {
				this.registry.previousLanguages.unshift( language );
				this.registry.previousLanguages = this.registry.previousLanguages.slice( 0, 5 );
			}
		},

		getLanguage: function () {
			return this.registry.language;
		},

		getDefaultLanguage: function () {
			return 'en';
		},

		getPreviousLanguages: function () {
			return this.registry.previousLanguages;
		},

		getPreviousInputMethods: function () {
			return this.registry.previousInputMethods || [];
		},

		// Set the given IM as the last used for the language
		setIM: function ( inputMethod ) {
			if ( !this.registry.imes ) {
				this.registry.imes = {};
			}

			// Do nothing if there's no actual change
			if ( inputMethod === this.registry.imes[ this.registry.language ] ) {
				return;
			}

			this.registry.imes[ this.getLanguage() ] = inputMethod;
			this.registry.isDirty = true;
			if ( !this.registry.previousInputMethods ) {
				this.registry.previousInputMethods = [];
			}

			// Add to the previous languages,
			if ( inputMethod !== 'system' ) {
				this.registry.previousInputMethods.unshift( inputMethod );
				this.registry.previousInputMethods =
					this.registry.previousInputMethods.slice( 0, 5 );
			}
		},

		// Return the last used or the default IM for language
		getIM: function ( language ) {
			if ( !this.registry.imes ) {
				this.registry.imes = {};
			}

			return this.registry.imes[ language ] || 'system';
		},

		save: function () {
			if ( !this.registry.isDirty ) {
				return;
			}

			try {
				window.localStorage.setItem(
					storageKey,
					JSON.stringify( {
						language: this.registry.language,
						previousLanguages: this.registry.previousLanguages,
						previousInputMethods: this.registry.previousInputMethods,
						imes: this.registry.imes
					} )
				);

				this.registry.isDirty = false;
			} catch ( e ) {
				// Continue using in-memory preferences.
			}
		},

		load: function () {
			var raw, data, languages, sources, imes, lang, im, keys, i;

			if ( this.isLoaded ) {
				return;
			}

			this.isLoaded = true;

			if ( this.registry.isDirty ) {
				return;
			}

			try {
				raw = window.localStorage.getItem( storageKey );
				if ( !raw ) {
					return;
				}
				data = JSON.parse( raw );
			} catch ( e ) {
				return;
			}

			if ( !data || typeof data !== 'object' || Array.isArray( data ) ) {
				return;
			}

			languages = $.ime.languages || {};
			sources = $.ime.sources || {};

			if ( typeof data.language === 'string' &&
				Object.prototype.hasOwnProperty.call( languages, data.language ) ) {
				this.registry.language = data.language;
			}

			if ( Array.isArray( data.previousLanguages ) ) {
				this.registry.previousLanguages = filterValidItems(
					data.previousLanguages,
					function ( code ) {
						return Object.prototype.hasOwnProperty.call( languages, code );
					}
				);
			}

			if ( Array.isArray( data.previousInputMethods ) ) {
				this.registry.previousInputMethods = filterValidItems(
					data.previousInputMethods,
					function ( id ) {
						return Object.prototype.hasOwnProperty.call( sources, id );
					}
				);
			}

			if ( data.imes && typeof data.imes === 'object' && !Array.isArray( data.imes ) ) {
				imes = { en: 'system' };
				keys = Object.keys( data.imes );
				for ( i = 0; i < keys.length; i++ ) {
					lang = keys[ i ];
					im = data.imes[ lang ];
					if ( Object.prototype.hasOwnProperty.call( languages, lang ) &&
						typeof im === 'string' &&
						( im === 'system' || Object.prototype.hasOwnProperty.call( sources, im ) ) ) {
						imes[ lang ] = im;
					}
				}
				this.registry.imes = imes;
			}

			this.registry.isDirty = false;
		}
	} );
}( jQuery ) );
