/*global QUnit*/

sap.ui.define([
	"tmform/controller/ScreenForm.controller"
], function (Controller) {
	"use strict";

	QUnit.module("ScreenForm Controller");

	QUnit.test("I should test the ScreenForm controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
