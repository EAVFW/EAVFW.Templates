import { ModelDrivenApp } from "@eavfw/apps";
import { EntityDefinition } from "@eavfw/manifest";

const noEntity = { logicalName: "", attributes: {} } as EntityDefinition;

/**
 * The model of the portal. An error in the answer to a save can be about the whole record, for example a value
 * that another record has. It names no entity, and the form then shows the text above the fields.
 */
export class PortalApp extends ModelDrivenApp {
    getEntityFromCollectionSchemaName(key: string) {
        return key ? super.getEntityFromCollectionSchemaName(key) : noEntity;
    }

    getAttributes(entityName: string) {
        return entityName ? super.getAttributes(entityName) : {};
    }
}
